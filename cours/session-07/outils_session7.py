"""FR : Fonctions du cours et du TP prêtes à importer dans votre notebook.

Elles regroupent des calculs réutilisés dans le cours et le TP 7.
Les commentaires expliquent chaque étape en français, puis en anglais.

EN: Course and practical functions ready to import into your notebook.

They group together calculations reused in the course and in TP7.
Each step is explained in French, then in English.
"""
import numpy as np
import pandas as pd
from scipy import stats
from scipy.linalg import orth
import statsmodels.api as sm
from statsmodels.formula.api import ols, glm


def selection_aic(donnees, cible, termes, famille=None):
    """FR : Chercher un modèle avec un AIC plus faible, étape par étape.

    donnees est le tableau, cible le nom de la réponse et termes la liste
    des prédicteurs possibles. Sans famille, on utilise une régression
    linéaire ; avec une famille, on utilise un GLM.
    La fonction renvoie le modèle retenu. Sa table selection_aic_table
    permet de voir les modèles comparés et leur AIC.
    Cette recherche ne garantit pas le meilleur modèle parmi tous les possibles.

    EN: Look for a model with a lower AIC, one step at a time.

    donnees is the data table, cible the response name, and termes the list
    of possible predictors. With no family, we use linear regression;
    with a family, we use a GLM.
    The function returns the selected model. Its selection_aic_table
    shows the models compared and their AIC values.
    This search does not guarantee the best of all possible models.
    """
    # FR : Cette petite fonction ajuste un modèle avec les variables choisies.
    # EN: This small function fits a model using the chosen variables.
    def ajuster(variables):
        # FR : S'il ne reste aucune variable, garder seulement la constante.
        # EN: If no variables remain, keep only the intercept.
        formule = cible + " ~ " + (" + ".join(variables) if variables else "1")
        if famille is None:
            return ols(formule, data=donnees).fit()
        return glm(formule, data=donnees, family=famille).fit(use_t=isinstance(famille, sm.families.Gamma))

    # FR : Calculer l'AIC de chaque modèle pour pouvoir les comparer.
    # EN: Calculate each model's AIC so that we can compare them.
    def critere(modele):
        if isinstance(famille, sm.families.Gamma):
            # FR : Pour Gamma, estimer ici la dispersion par déviance / nombre de pays.
            # EN: For Gamma, estimate dispersion here as deviance / number of countries.
            dispersion = modele.deviance / modele.nobs
            log_vraisemblance = stats.gamma.logpdf(modele.model.endog,
                a=1 / dispersion, scale=modele.fittedvalues * dispersion).sum()
            return -2 * log_vraisemblance + 2 * (len(modele.params) + 1)
        return modele.aic

    # FR : Partir du modèle qui contient tous les prédicteurs proposés.
    # EN: Start with the model containing all the proposed predictors.
    retenus = list(termes)
    modele = ajuster(retenus)
    historique = []
    etape = 0
    while True:
        # FR : Noter le modèle actuel, puis essayer de modifier une variable à la fois.
        # EN: Record the current model, then try changing one variable at a time.
        meilleur, meilleurs_termes = modele, retenus.copy()
        historique.append([etape, modele.model.formula, critere(modele)])
        for variable in termes:
            candidats = retenus.copy()
            # FR : Retirer une variable présente, ou ajouter une variable absente.
            # EN: Remove a variable already in the model, or add one that is absent.
            if variable in candidats:
                candidats.remove(variable)
            else:
                candidats.append(variable)
            essai = ajuster(candidats)
            historique.append([etape, essai.model.formula, critere(essai)])

            # FR : Garder un changement seulement si l'AIC diminue.
            # EN: Keep a change only if it lowers AIC.
            if critere(essai) < critere(meilleur) - 1e-7:
                meilleur, meilleurs_termes = essai, candidats

        # FR : S'arrêter si aucun changement n'améliore l'AIC.
        # EN: Stop if no change improves AIC.
        if meilleurs_termes == retenus:
            modele.selection_aic_table = pd.DataFrame(historique, columns=['step', 'formula', 'AIC'])
            return modele
        # FR : Sinon, repartir du meilleur modèle trouvé à cette étape.
        # EN: Otherwise, continue from the best model found at this step.
        modele, retenus = meilleur, meilleurs_termes
        etape += 1


def predire_gam(modele, donnees):
    """FR : Calculer les prédictions d'un GAM déjà ajusté.

    donnees contient les valeurs à utiliser pour les prédictions.
    Garder seulement les prédicteurs lisses, dans le même ordre que lors
    de l'ajustement. La fonction renvoie une prédiction par ligne.

    EN: Calculate predictions from a GAM that has already been fitted.

    donnees contains the values to use for prediction.
    Keep only the smooth predictors, in the same order as when fitting
    the model. The function returns one prediction per row.
    """
    # FR : Préparer la colonne de 1 qui correspond à la constante du modèle.
    # EN: Prepare the column of ones for the model's intercept.
    composantes = [np.ones((len(donnees), 1))]
    valeurs = np.asarray(donnees)

    # FR : Reprendre les transformations apprises pour chaque prédicteur.
    # EN: Reuse the transformations learned for each predictor.
    for j, base in enumerate(modele.model.smoother.smoothers):
        x = base.transform_data(valeurs[:, j], initialize=False)

        # FR : Reconstruire les courbes exactement comme lors de l'ajustement.
        # EN: Build the curve components exactly as they were when fitting the model.
        matrice = base._splines_x(x)[:, :-1]
        matrice[:, 1:] -= base.transf_mean
        composantes.append(matrice @ base.ctransf)
    # FR : Réunir les colonnes et calculer les prédictions du modèle.
    # EN: Combine the columns and calculate the model's predictions.
    return modele.predict(exog=np.column_stack(composantes), transform=False)


def diagnostic_gam(modele, donnees, repetitions=400, graine=2026):
    """FR : Préparer trois tableaux pour examiner un GAM.

    effets résume la complexité de chaque courbe et teste si son effet est nul.
    dimension aide à repérer une courbe qui manque de souplesse (k-index).
    concurvite mesure à quel point les effets peuvent se confondre.
    donnees doit contenir les prédicteurs utilisés pour l'ajustement,
    avec les mêmes lignes et colonnes, dans le même ordre.
    Les tests sont approximatifs et dépendent du lissage choisi.
    Le k-index utilisé ici concerne les effets d'une seule variable.

    EN: Prepare three tables to examine a GAM.

    effets reports each curve's complexity and tests whether its effect is zero.
    dimension helps detect a curve that may need more flexibility (k-index).
    concurvite measures how much the effects overlap.
    donnees must contain the predictors used to fit the model,
    with the same rows and columns, in the same order.
    The tests are approximate and depend on the chosen amount of smoothing.
    The k-index used here applies to effects of a single variable.
    """
    # FR : Préparer un tableau par type de diagnostic, avec une ligne par variable.
    # EN: Prepare a table for each type of check, with one row per variable.
    variables = list(donnees.columns)
    effets = pd.DataFrame(index=variables, columns=['edf', 'Wald', 'p'], dtype=float)
    dimension = pd.DataFrame(index=variables, columns=["k'", 'edf', 'k-index', 'p'], dtype=float)
    concurvite = pd.DataFrame(index=variables, columns=['worst', 'observed', 'estimate'], dtype=float)
    # FR : Récupérer les résidus et fixer la graine pour reproduire les mélanges.
    # EN: Get the residuals and set the seed so that the shuffles can be reproduced.
    residus = np.asarray(modele.resid_response)
    matrice = modele.model.exog
    generateur = np.random.default_rng(graine)

    # FR : Mélanger les résidus pour obtenir une référence sans ordre particulier.
    # EN: Shuffle the residuals to create a reference with no particular order.
    variances_perm = np.zeros(repetitions)
    for repetition in range(repetitions):
        melange = generateur.permutation(residus)
        variances_perm[repetition] = np.mean(np.diff(melange) ** 2) / 2

    for j, variable in enumerate(variables):
        # FR : Retrouver les colonnes du modèle qui décrivent l'effet de cette variable.
        # EN: Find the model columns that describe this variable's effect.
        colonnes = 1 + np.flatnonzero(modele.model.smoother.mask[j])
        edf = modele.edf[colonnes].sum()

        # FR : Tester si cet effet est nul ; edf indique sa complexité estimée.
        # EN: Test whether this effect is zero; edf describes its estimated complexity.
        contraintes = np.eye(len(modele.params))[colonnes]
        test = modele.wald_test(contraintes, df_constraints=edf, scalar=True)
        effets.loc[variable] = [edf, float(np.squeeze(test.statistic)), float(test.pvalue)]

        # FR : Comparer les résidus de pays proches sur l'axe de cette variable.
        # Un petit k-index peut signaler une tendance que le modèle décrit mal.
        # EN: Compare residuals from countries close along this variable's axis.
        # A small k-index may indicate a pattern that the model does not capture well.
        ordre = np.argsort(donnees[variable].to_numpy())
        variance_voisine = np.mean(np.diff(residus[ordre]) ** 2) / 2
        dimension.loc[variable] = [len(colonnes), edf,
            variance_voisine / np.mean(residus ** 2),
            np.mean(variances_perm < variance_voisine)]

        # FR : Vérifier à quel point les autres effets peuvent reproduire cet effet.
        # EN: Check how well the other effects can reproduce this effect.
        composante = matrice[:, colonnes]
        autres = orth(np.delete(matrice, colonnes, axis=1))
        projection = autres.T @ composante
        contribution = composante @ modele.params[colonnes]
        # FR : Calculer trois indices de redondance, entre 0 et 1 :
        # maximale possible, celle de l'effet ajusté et une mesure sur toutes ses composantes.
        # EN: Calculate three overlap indices, between 0 and 1:
        # the maximum possible, the fitted effect's overlap, and a measure across its components.
        maximale = np.linalg.svd(autres.T @ orth(composante), compute_uv=False)[0] ** 2
        observee = np.sum((autres.T @ contribution) ** 2) / np.sum(contribution ** 2)
        estimee = np.sum(projection ** 2) / np.sum(composante ** 2)
        concurvite.loc[variable] = [maximale, observee, estimee]
    return effets, dimension, concurvite


def importance_oob(foret, donnees, reponse, graine=502):
    """FR : Mesurer l'importance des variables d'une forêt déjà ajustée.

    Pour chaque arbre, on utilise les pays qui n'ont pas servi à l'ajuster
    (OOB). On mélange les valeurs d'une variable : si l'erreur augmente,
    cette variable était utile aux prédictions.
    donnees et reponse sont les données d'ajustement, dans le même ordre.
    Le résultat est l'augmentation moyenne de l'erreur quadratique (MSE)
    par variable, en faisant la moyenne sur les arbres.

    EN: Measure variable importance in a forest that has already been fitted.

    For each tree, use the countries that were not used to fit it (OOB).
    Shuffle one variable's values: if the error increases, that variable
    was useful for prediction.
    donnees and reponse are the training data, in their original order.
    The result is the mean increase in squared prediction error (MSE)
    for each variable, averaged across trees.
    """
    # FR : Préparer les données et une somme des augmentations d'erreur par variable.
    # EN: Prepare the data and a running total of error increases for each variable.
    X = np.asarray(donnees)
    y = np.asarray(reponse)
    importance = np.zeros(X.shape[1])
    generateur = np.random.default_rng(graine)
    for arbre, tirage in zip(foret.estimators_, foret.estimators_samples_):
        # FR : Garder les pays absents du tirage utilisé pour construire cet arbre.
        # EN: Keep the countries absent from the sample used to build this tree.
        indices = np.setdiff1d(np.arange(len(X)), tirage)
        X_oob, y_oob = X[indices], y[indices]
        # FR : Mesurer l'erreur de cet arbre avant de modifier les données.
        # EN: Measure this tree's error before changing the data.
        erreur = np.mean((y_oob - arbre.predict(X_oob)) ** 2)

        # FR : Mélanger une variable à la fois et mesurer l'augmentation de l'erreur.
        # EN: Shuffle one variable at a time and measure the increase in error.
        for j in range(X.shape[1]):
            melange = X_oob.copy()
            melange[:, j] = generateur.permutation(melange[:, j])
            importance[j] += np.mean((y_oob - arbre.predict(melange)) ** 2) - erreur
    # FR : Faire la moyenne sur tous les arbres et associer chaque valeur à sa variable.
    # EN: Average across all trees and label each value with its variable name.
    return pd.Series(importance / len(foret.estimators_), index=donnees.columns)


def penalites_reml(y, base):
    """FR : Choisir le lissage de chaque courbe d'un GAM gaussien par REML.
    Utilisez seulement la réponse et les courbes des pays d'apprentissage.
    Le résultat s'utilise comme argument alpha de GLMGam avec une constante.

    EN: Choose how much to smooth each curve of a Gaussian GAM using REML.
    Use only the training responses and spline basis. Pass the result as
    alpha to GLMGam with an intercept.
    """
    from scipy.linalg import block_diag
    from scipy.optimize import minimize

    # FR : Chaque courbe a sa propre pénalité. Elle limite les changements de pente.
    # EN: Each curve has a separate penalty that limits changes in slope.
    y = np.asarray(y, dtype=float)
    X = np.column_stack((np.ones(len(y)), base.basis))
    matrices = base.penalty_matrices
    rangs = np.array([np.linalg.matrix_rank(m) for m in matrices])
    ddl = len(y) - X.shape[1] + rangs.sum()
    if ddl <= 0 or np.linalg.matrix_rank(X) < X.shape[1]:
        raise ValueError("Trop peu de valeurs distinctes ou prédicteurs redondants. "
                         "Too few distinct values or redundant predictors.")

    # FR : Comparer les lissages en tenant compte des coefficients à estimer.
    # EN: Compare smoothing levels while accounting for the coefficients we estimate.
    def critere(log_alpha):
        # FR : GLMGam utilise le double de la pénalité dans le système d'équations.
        # EN: GLMGam doubles the penalty in its system of equations.
        S = block_diag(0., *[2 * a * m for a, m in zip(np.exp(log_alpha), matrices)])
        A = X.T @ X + S
        beta = np.linalg.solve(A, X.T @ y)
        erreur = np.sum((y - X @ beta) ** 2) + beta @ S @ beta
        return ddl * np.log(erreur / ddl) + np.linalg.slogdet(A)[1] - rangs @ log_alpha

    # FR : Chercher des pénalités positives, sur une échelle logarithmique.
    # EN: Search for positive penalties on a logarithmic scale.
    choix = minimize(critere, np.zeros(len(matrices)), method="L-BFGS-B",
                     bounds=[(-16, 16)] * len(matrices))
    if not choix.success:
        choix = minimize(critere, np.zeros(len(matrices)), method="Powell",
                         bounds=[(-16, 16)] * len(matrices))
    if not choix.success:
        raise RuntimeError("Le lissage n'a pas convergé. Smoothing did not converge.")
    return np.exp(choix.x).tolist()


def plis_validation(n, k=5, graine=601):
    """FR : Répartir n pays au hasard entre k groupes de tailles proches.
    Pour un même ordre des pays et une même graine, on retrouve les mêmes groupes.

    EN: Randomly split n countries into k groups of similar size.
    The same country order and seed give the same groups.
    """
    import random

    if not 2 <= k <= n:
        raise ValueError("Il faut au moins un pays par pli. Each fold needs a country.")

    # FR : Préparer le même tirage reproductible pour toutes les versions du TP.
    # EN: Set up the same reproducible draw for all versions of the practical.
    etat = []
    for _ in range(51 + 624):
        graine = (69069 * graine + 1) % 2**32
        etat.append(graine)
    generateur = random.Random()
    generateur.setstate((3, tuple(etat[51:] + [624]), None))

    # FR : Répéter les numéros de 1 à k, puis les tirer sans remise.
    # EN: Repeat the numbers from 1 to k, then draw without replacement.
    disponibles = list(np.arange(n) % k + 1)
    plis = np.empty(n, dtype=int)
    for i in range(n):
        taille = n - i
        bits = (taille - 1).bit_length()
        masque = (1 << bits) - 1
        # FR : Seuls les indices encore disponibles peuvent être tirés.
        # EN: Draw only from positions still available.
        j = taille
        while j >= taille:
            j = 0
            for _ in range(bits // 16 + 1):
                j = (j << 16) + generateur.getrandbits(16)
            j &= masque
        plis[i] = disponibles[j]
        disponibles[j] = disponibles[taille - 1]
    return plis


def graduations_gam(axe, variable):
    """FR : Afficher les valeurs du prédicteur dans son unité d'origine.
    EN: Show the predictor values in their original unit.
    """
    # FR : Les splines du cours ramènent les valeurs entre 0 et 1 pour l'ajustement.
    # EN: The course splines scale the predictor to the interval from 0 to 1.
    minimum, maximum = variable.min(), variable.max()
    valeurs = np.linspace(minimum, maximum, 5)
    axe.set_xticks(np.linspace(0, 1, 5), [f"{v:.5g}" for v in valeurs])
