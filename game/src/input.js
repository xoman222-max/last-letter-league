// Keyboard and button input for LAST LETTER LEAGUE: Enter links a word, F
// finishes a Zen game (only when the input is empty, so typing a word with F
// in it never ends the game by mistake).
export function createInput(refs, actions) {
  refs.input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      actions.submit(refs.input.value);
    } else if ((event.key === 'f' || event.key === 'F') && refs.input.value === '') {
      event.preventDefault();
      actions.finish();
    }
  });
  refs.submit.addEventListener('click', () => actions.submit(refs.input.value));
  refs.finish.addEventListener('click', () => actions.finish());
}
