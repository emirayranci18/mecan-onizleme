// Tonnage picker. Without JS every crane stays listed.
document.documentElement.classList.add('mcn-js');
const buttons = document.querySelectorAll('[data-mcn-vinc]');
buttons.forEach(button => {
  button.setAttribute('aria-pressed', button.dataset.mcnVinc === 'mcn-v110');
  button.addEventListener('click', () => {
    window.mcnTonaj?.(Number(button.dataset.mcnVinc.slice(5)));
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    document.querySelectorAll('.mcn-vinc').forEach(v => v.classList.toggle('mcn-aktif', v.id === button.dataset.mcnVinc));
  });
});
