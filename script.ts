interface Post {
  body: string;
  id: number;
  title: string;
  userId: number;
}

const url = "https://jsonplaceholder.typicode.com/posts";
const CHAVE_FAVORITOS = "favoritos";

const getFavoritos = (): number[] => {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || "[]");
  } catch {
    return [];
  }
};

const setFavorito = (ids: number[]) => {
  const unicos = Array.from(new Set(ids));
  localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(unicos));
};

const isFavorito = (id: number) => getFavoritos().includes(id);

const alternarFavorito = (id: number) => {
  const favoritos = new Set(getFavoritos());
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  setFavorito([...favoritos]);
};

const buscarPosts = async (): Promise<Post[]> => {
  try {
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`Erro HTTP: ${resposta.status} ${resposta.statusText}`);
    return await resposta.json();
  } catch (erro) {
    console.error("Falha ao buscar dados:", erro);
    return [];
  }
};

const construirItemPost = (post: Post, favoritado: boolean): string => `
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

const construirLista = (posts: Post[], lista: HTMLUListElement) => {
  const idsFavoritos = getFavoritos();
  lista.innerHTML = posts.map(p => construirItemPost(p, idsFavoritos.includes(p.id))).join("");
};

async function obterLocalizacaoPorIP() {
  const resposta = await fetch("https://ipinfo.io/json");
  return await resposta.json();
}


const construirLocalizacao = (localizacao: any) => {
  const local = document.getElementById("localizacao");
  const latEl = document.getElementById("lat");
  const longEl = document.getElementById("long");

  if (!local || !latEl || !longEl) return;

  local.textContent = `${localizacao.city} - ${localizacao.region}, ${localizacao.country}`;
  latEl.textContent = localizacao.loc.split(",")[0];
  longEl.textContent = localizacao.loc.split(",")[1];
};


let TODOS_POSTS: Post[] = [];
let listaPosts: HTMLUListElement;
let listaFavoritos: HTMLUListElement;

const renderizar = () => {
  const idsFavoritos = getFavoritos();
  construirLista(TODOS_POSTS, listaPosts);
  const favoritos = TODOS_POSTS.filter(p => idsFavoritos.includes(p.id));
  construirLista(favoritos, listaFavoritos);
};

const vincularCliqueEstrela = (ul: HTMLUListElement) => {
  ul.addEventListener("click", (e) => {
    const alvo = e.target as Element | null;
    const botao = alvo?.closest(".botao-favorito") as HTMLButtonElement | null;
    if (!botao) return;
    const id = Number(botao.dataset.id);
    if (Number.isNaN(id)) return;
    alternarFavorito(id);
    renderizar();
  });
};

const main = async () => {
  listaPosts = document.getElementById("post-lista") as HTMLUListElement;
  listaFavoritos = document.getElementById("favoritos-lista") as HTMLUListElement;

  TODOS_POSTS = await buscarPosts();
  renderizar();

  vincularCliqueEstrela(listaPosts);
  vincularCliqueEstrela(listaFavoritos);

  try {
    const dadosLocalizacao = await obterLocalizacaoPorIP();
    construirLocalizacao(dadosLocalizacao);
  } catch (e) {
    console.warn("Não foi possível obter a localização:", e);
  }
};

main();