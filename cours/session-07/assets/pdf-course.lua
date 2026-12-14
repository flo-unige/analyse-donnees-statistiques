-- Keep video and download links usable in the PDF edition.
local site = "https://flo-unige.github.io/analyse-donnees-statistiques/"

function RawBlock(block)
  if not quarto.doc.is_format("typst") or block.format ~= "html" then return nil end
  if not block.text:find('class="cours-video"', 1, true) then return nil end
  local title = block.text:match('<video[^>]-aria%-label="([^"]+)"')
  local url = block.text:match('<source[^>]-src="([^"]+)"')
  if title and url then
    return pandoc.Para({pandoc.Link(title, url:gsub("&amp;", "&"))})
  end
end

function Link(link)
  if not quarto.doc.is_format("typst") then return nil end
  local target = link.target
  if target:match("^%a[%w+.-]*:") or target:match("^#") or target:match("^//") then
    return nil
  end
  if target:match("^%.%./%.%./") then
    target = target:sub(7)
  elseif target:match("^%.%./") then
    target = "cours/" .. target:sub(4)
  elseif target:match("^/") then
    target = target:sub(2)
  else
    target = "cours/session-07/" .. target
  end
  link.target = site .. target
  return link
end
