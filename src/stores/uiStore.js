export function createUiState() {
  const storedTheme = localStorage.getItem('theme')
  const prefersDark =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDarkTheme = storedTheme ? storedTheme === 'dark' : prefersDark

  return {
    isDarkTheme,
    themeMedia: window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null,
    isCatalogSaving: false,
    deletingCatalogEntityId: null,
    catalogSaveVersion: 0,
    confirmDialog: null,
  }
}
