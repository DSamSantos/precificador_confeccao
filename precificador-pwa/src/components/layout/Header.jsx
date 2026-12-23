import { useStore } from '@hooks/useStore';

export default function Header() {
  const { selectors } = useStore();

  return (
    <header class="app-header" role="banner">
      <div class="container flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="" width="40" height="40" class="rounded-lg object-cover" aria-hidden="true" />
          <h1 class="syllable-safe text-title-lg font-display text-brand">Precificador da Danielle</h1>
        </div>
        {/* Quick stats */}
        <div class="hidden lg:flex items-center gap-4 text-caption text-secondary">
          <span>Insumos: <strong>{selectors.insumosAtivos.value.length}</strong></span>
          <span>Tipos: <strong>{selectors.tiposList.value.length}</strong></span>
        </div>
      </div>
    </header>
  );
}