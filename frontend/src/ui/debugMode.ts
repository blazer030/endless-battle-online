// 網址帶 debug 參數（例如 ?debug）時打開只給開發者看的入口
export const isDebugMode = (): boolean => new URLSearchParams(window.location.search).has("debug")
