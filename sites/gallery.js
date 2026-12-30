const sheet = document.querySelector('dialog');
const promptText = sheet.querySelector('#prompt');
const statusLine = sheet.querySelector('output');

for (const button of document.querySelectorAll('[data-prompt]')) {
  button.addEventListener('click', () => {
    sheet.querySelector('h2').textContent = button.closest('article').querySelector('h2').textContent;
    promptText.textContent = button.dataset.prompt;
    statusLine.textContent = '';
    sheet.showModal();
  });
}

sheet.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent);
    statusLine.textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren(promptText);
    statusLine.textContent = 'Copy the selected text.';
  }
});
