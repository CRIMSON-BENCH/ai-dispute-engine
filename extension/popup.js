const API_BASE = "https://www.aidisputeengine.com";
const keyInput = document.getElementById("key");
const goBtn = document.getElementById("go");
const out = document.getElementById("out");

// Restore saved key.
chrome.storage.local.get("ade_key").then(({ ade_key }) => {
  if (ade_key) keyInput.value = ade_key;
});

function grabPageText() {
  const sel = window.getSelection().toString().trim();
  const text = sel || document.body.innerText || "";
  return text.slice(0, 12000);
}

goBtn.addEventListener("click", async () => {
  const key = keyInput.value.trim();
  if (!key) {
    out.textContent = "Enter your API key first.";
    return;
  }
  chrome.storage.local.set({ ade_key: key });

  goBtn.disabled = true;
  out.textContent = "Reading the page…";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result: contract }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: grabPageText,
    });

    if (!contract || contract.length < 40) {
      out.textContent = "Couldn't find enough contract text. Select the text and try again.";
      goBtn.disabled = false;
      return;
    }

    out.textContent = "Analyzing…";
    const r = await fetch(`${API_BASE}/api/v1/am-i-screwed`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ input: { contract } }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) out.textContent = "Invalid API key.";
    else if (r.status === 402) out.textContent = "Out of tokens — add a plan at aidisputeengine.com/pricing.";
    else if (!r.ok) out.textContent = `Error: ${d.error || r.status}`;
    else out.textContent = (d.text || "No issues found.") + "\n\n⚖ Not legal advice.";
  } catch (e) {
    out.textContent = "Something went wrong. Try again.";
  } finally {
    goBtn.disabled = false;
  }
});
