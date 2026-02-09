"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
const url = "https://jsonplaceholder.typicode.com/posts";
const CHAVE_FAVORITOS = "favoritos";
const getFavoritos = () => {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || "[]");
    }
    catch (_a) {
        return [];
    }
};
const setFavorito = (ids) => {
    const unicos = Array.from(new Set(ids));
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(unicos));
};
const isFavorito = (id) => getFavoritos().includes(id);
const alternarFavorito = (id) => {
    const favoritos = new Set(getFavoritos());
    favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
    setFavorito([...favoritos]);
};
const buscarPosts = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const resposta = yield fetch(url);
        if (!resposta.ok)
            throw new Error(`Erro HTTP: ${resposta.status} ${resposta.statusText}`);
        return yield resposta.json();
    }
    catch (erro) {
        console.error("Falha ao buscar dados:", erro);
        return [];
    }
});
const construirItemPost = (post, favoritado) => `
  <li>
    <button
      class="botao-favorito ${favoritado ? "favorited" : ""}"
      aria-label="${favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
      title="${favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
      data-id="${post.id}"
    >
      ${favoritado ? "★" : "☆"}
    </button>
    <h3>${post.title}</h3>
    <p>${post.body}</p>
  </li>
`;
const construirLista = (posts, lista) => {
    const idsFavoritos = getFavoritos();
    lista.innerHTML = posts.map(p => construirItemPost(p, idsFavoritos.includes(p.id))).join("");
};
function obterLocalizacaoPorIP() {
    return __awaiter(this, void 0, void 0, function* () {
        const resposta = yield fetch("https://ipinfo.io/json");
        return yield resposta.json();
    });
}
const construirLocalizacao = (localizacao) => {
    const local = document.getElementById("localizacao");
    const latEl = document.getElementById("lat");
    const longEl = document.getElementById("long");
    if (!local || !latEl || !longEl)
        return;
    local.textContent = `${localizacao.city} - ${localizacao.region}, ${localizacao.country}`;
    latEl.textContent = localizacao.loc.split(",")[0];
    longEl.textContent = localizacao.loc.split(",")[1];
};
let TODOS_POSTS = [];
let listaPosts;
let listaFavoritos;
const renderizar = () => {
    const idsFavoritos = getFavoritos();
    construirLista(TODOS_POSTS, listaPosts);
    const favoritos = TODOS_POSTS.filter(p => idsFavoritos.includes(p.id));
    construirLista(favoritos, listaFavoritos);
};
const vincularCliqueEstrela = (ul) => {
    ul.addEventListener("click", (e) => {
        const alvo = e.target;
        const botao = alvo === null || alvo === void 0 ? void 0 : alvo.closest(".botao-favorito");
        if (!botao)
            return;
        const id = Number(botao.dataset.id);
        if (Number.isNaN(id))
            return;
        alternarFavorito(id);
        renderizar();
    });
};
const main = () => __awaiter(void 0, void 0, void 0, function* () {
    listaPosts = document.getElementById("post-lista");
    listaFavoritos = document.getElementById("favoritos-lista");
    TODOS_POSTS = yield buscarPosts();
    renderizar();
    vincularCliqueEstrela(listaPosts);
    vincularCliqueEstrela(listaFavoritos);
    try {
        const dadosLocalizacao = yield obterLocalizacaoPorIP();
        construirLocalizacao(dadosLocalizacao);
    }
    catch (e) {
        console.warn("Não foi possível obter a localização:", e);
    }
});
main();
