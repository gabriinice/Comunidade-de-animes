// Gerenciador de dados - localStorage

class DataManager {
  constructor() {
    this.inicializarDados();
  }

  // Inicializar dados
  inicializarDados() {
    if (!localStorage.getItem('animes')) {
      const defaultAnimes = [
        {
          id: 1,
          title: "Attack on Titan",
          genre: ["Ação", "Drama", "Fantasia"],
          image: "../IMAGENS/attack on titan.jpeg",
          description: "A humanidade vive atrás de muralhas para se proteger dos Titãs, criaturas gigantes que devoram humanos.",
          episodes: 87,
          status: "Finalizado"
        },
        {
          id: 2,
          title: "Banana Fish",
          genre: ["Drama", "Thriller", "Crime"],
          image: "../IMAGENS/banana fish.jpg",
          description: "Ash Lynx, um jovem líder de gangue em Nova York, investiga uma droga misteriosa chamada 'Banana Fish'.",
          episodes: 24,
          status: "Finalizado"
        },
        {
          id: 3,
          title: "Black Butler",
          genre: ["Sobrenatural", "Drama", "Mistério"],
          image: "../IMAGENS/black butler.webp",
          description: "Ciel Phantomhive, um jovem nobre, faz um contrato com um demônio chamado Sebastian.",
          episodes: 46,
          status: "Finalizado"
        },
        {
          id: 4,
          title: "My Hero Academia",
          genre: ["Ação", "Shounen", "Super-herói"],
          image: "../IMAGENS/bnha.webp",
          description: "Em um mundo onde quase todos têm superpoderes, Izuku Midoriya luta para se tornar um herói.",
          episodes: 138,
          status: "Em andamento"
        },
        {
          id: 5,
          title: "Chainsaw Man",
          genre: ["Ação", "Horror", "Sobrenatural"],
          image: "../IMAGENS/chainsaw.webp",
          description: "Denji se funde com seu demônio de estimação Pochita para se tornar o Chainsaw Man.",
          episodes: 12,
          status: "Em andamento"
        },
        {
          id: 6,
          title: "Charlotte",
          genre: ["Drama", "Sobrenatural", "Romance"],
          image: "../IMAGENS/Charlotte.jpg",
          description: "Yuu Otosaka possui a habilidade de controlar outras pessoas por alguns segundos.",
          episodes: 13,
          status: "Finalizado"
        },
        {
          id: 7,
          title: "Cyberpunk: Edgerunners",
          genre: ["Ação", "Cyberpunk", "Drama"],
          image: "../IMAGENS/cyberpunk.jpg",
          description: "David Martinez se torna um mercenário cibernético em Night City.",
          episodes: 10,
          status: "Finalizado"
        },
        {
          id: 8,
          title: "Dan Da Dan",
          genre: ["Ação", "Comédia", "Sobrenatural"],
          image: "../IMAGENS/dan da dan.webp",
          description: "Momo e Okarun se envolvem em aventuras sobrenaturais envolvendo alienígenas e fantasmas.",
          episodes: 12,
          status: "Em andamento"
        },
        {
          id: 9,
          title: "Darling in the FranXX",
          genre: ["Ação", "Drama", "Romance", "Mecha"],
          image: "../IMAGENS/Darling_in_the_Franxx.jpg",
          description: "Em um futuro distópico, jovens pilotos controlam mechas gigantes chamados FranXX.",
          episodes: 24,
          status: "Finalizado"
        },
        {
          id: 10,
          title: "Death Note",
          genre: ["Thriller", "Sobrenatural", "Drama", "Psicológico"],
          image: "../IMAGENS/deathnote.webp",
          description: "Light Yagami encontra um caderno sobrenatural que pode matar qualquer pessoa cujo nome seja escrito nele.",
          episodes: 37,
          status: "Finalizado"
        },
        {
          id: 11,
          title: "Demon Slayer",
          genre: ["Ação", "Sobrenatural", "Shounen"],
          image: "../IMAGENS/demonslayer.jpg",
          description: "Tanjiro Kamado se torna um caçador de demônios para salvar sua irmã transformada em demônio.",
          episodes: 44,
          status: "Em andamento"
        },
        {
          id: 12,
          title: "Frieren: Beyond Journey's End",
          genre: ["Aventura", "Drama", "Fantasia"],
          image: "../IMAGENS/frieren.jpg",
          description: "Após derrotar o Rei Demônio, a elfa Frieren embarca em uma jornada de autodescoberta.",
          episodes: 28,
          status: "Em andamento"
        },
        {
          id: 13,
          title: "Hellsing Ultimate",
          genre: ["Ação", "Horror", "Sobrenatural"],
          image: "../IMAGENS/hellsing.jpg",
          description: "Alucard, um vampiro poderoso, trabalha para a organização Hellsing.",
          episodes: 10,
          status: "Finalizado"
        },
        {
          id: 14,
          title: "Jujutsu Kaisen",
          genre: ["Ação", "Sobrenatural", "Shounen"],
          image: "../IMAGENS/jujutsu_kaisen_poster.jpg",
          description: "Yuji Itadori se junta a uma escola de feiticeiros para combater maldições sobrenaturais.",
          episodes: 24,
          status: "Em andamento"
        },
        {
          id: 15,
          title: "Kaiju No. 8",
          genre: ["Ação", "Sci-Fi", "Shounen"],
          image: "../IMAGENS/kaiju no 8.webp",
          description: "Kafka Hibino luta contra kaijus gigantes que ameaçam a humanidade.",
          episodes: 12,
          status: "Em andamento"
        },
        {
          id: 16,
          title: "Mashle: Magic and Muscles",
          genre: ["Comédia", "Ação", "Magia"],
          image: "../IMAGENS/mashle magic and muscles.webp",
          description: "Mash Burnedead usa força física pura para sobreviver em uma escola de magia.",
          episodes: 24,
          status: "Em andamento"
        },
        {
          id: 17,
          title: "One Piece",
          genre: ["Ação", "Aventura", "Comédia"],
          image: "../IMAGENS/one piece.jpg",
          description: "Monkey D. Luffy e sua tripulação pirata buscam o tesouro lendário conhecido como One Piece.",
          episodes: 1000,
          status: "Em andamento"
        },
        {
          id: 18,
          title: "Sword Art Online",
          genre: ["Ação", "Romance", "Sci-Fi"],
          image: "../IMAGENS/Sao.jpg",
          description: "Jogadores ficam presos em um MMORPG virtual onde a morte no jogo significa morte na vida real.",
          episodes: 96,
          status: "Em andamento"
        },
        {
          id: 19,
          title: "Solo Leveling",
          genre: ["Ação", "Fantasia", "Aventura"],
          image: "../IMAGENS/solo-leveling.jpg",
          description: "A jornada de Sung Jin-Woo de caçador mais fraco para o mais poderoso do mundo.",
          episodes: 12,
          status: "Em andamento"
        },
        {
          id: 20,
          title: "Solo Leveling (Alternative)",
          genre: ["Ação", "Fantasia", "Aventura"],
          image: "../IMAGENS/sololeveling.jfif",
          description: "Versão alternativa - A jornada de Sung Jin-Woo de caçador mais fraco para o mais poderoso do mundo.",
          episodes: 12,
          status: "Em andamento"
        },
        {
          id: 21,
          title: "Spy x Family",
          genre: ["Comédia", "Ação", "Drama", "Família"],
          image: "../IMAGENS/spy family.webp",
          description: "Um espião, uma assassina e uma telepata formam uma família falsa para uma missão secreta.",
          episodes: 25,
          status: "Em andamento"
        },
        {
          id: 22,
          title: "That Time I Got Reincarnated as a Slime",
          genre: ["Fantasia", "Isekai", "Comédia"],
          image: "../IMAGENS/tensei shitara slime datta ken.webp",
          description: "Satoru Mikami é reencarnado como um slime em outro mundo.",
          episodes: 48,
          status: "Em andamento"
        },
        {
          id: 23,
          title: "Yu-Gi-Oh!",
          genre: ["Ação", "Aventura", "Sobrenatural"],
          image: "../IMAGENS/yu gi oh.jpg",
          description: "Yugi Muto e seu alter ego, o Faraó, duelam com cartas mágicas para salvar o mundo.",
          episodes: 224,
          status: "Finalizado"
        },
        {
          id: 24,
          title: "Yu Yu Hakusho",
          genre: ["Ação", "Sobrenatural", "Shounen"],
          image: "../IMAGENS/yuyu hakusho.webp",
          description: "Yusuke Urameshi se torna um detetive espiritual após morrer salvando uma criança.",
          episodes: 112,
          status: "Finalizado"
        }

      ];
      localStorage.setItem('animes', JSON.stringify(defaultAnimes));
    }

    if (!localStorage.getItem('users')) {
      localStorage.setItem('users', JSON.stringify([]));
    }

    if (!localStorage.getItem('currentUser')) {
      localStorage.setItem('currentUser', JSON.stringify(null));
    }
  }

  // Animes
  obterTodosAnimes() {
    return JSON.parse(localStorage.getItem('animes')) || [];
  }

  obterAnimePorId(id) {
    const animes = this.obterTodosAnimes();
    return animes.find(anime => anime.id === parseInt(id));
  }

  buscarAnimes(query) {
    const animes = this.obterTodosAnimes();
    return animes.filter(anime =>
      anime.title.toLowerCase().includes(query.toLowerCase()) ||
      anime.genre.some(g => g.toLowerCase().includes(query.toLowerCase()))
    );
  }

  filtrarAnimesPorGenero(genre) {
    const animes = this.obterTodosAnimes();
    return animes.filter(anime => anime.genre.includes(genre));
  }

  // Usuários
  obterTodosUsuarios() {
    return JSON.parse(localStorage.getItem('users')) || [];
  }

  criarUsuario(userData) {
    const users = this.obterTodosUsuarios();
    const newUser = {
      id: Date.now(),
      username: userData.username,
      email: userData.email,
      password: userData.password, // Em produção, usar hash
      role: 'user', // 'user' ou 'admin'
      lists: [],
      ratings: {},
      comments: {},
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return newUser;
  }

  obterUsuarioPorEmail(email) {
    const users = this.obterTodosUsuarios();
    return users.find(user => user.email === email);
  }

  atualizarUsuario(userId, userData) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...userData };
      localStorage.setItem('users', JSON.stringify(users));
      return users[userIndex];
    }
    return null;
  }

  excluirUsuario(userId) {
    const users = this.obterTodosUsuarios();
    const filteredUsers = users.filter(user => user.id !== userId);
    localStorage.setItem('users', JSON.stringify(filteredUsers));
  }

  // Sessão
  obterUsuarioAtual() {
    return JSON.parse(localStorage.getItem('currentUser'));
  }

  definirUsuarioAtual(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  sair() {
    localStorage.setItem('currentUser', JSON.stringify(null));
  }

  // Listas
  criarListaUsuario(userId, listName) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      const newList = {
        id: Date.now(),
        name: listName,
        animes: [],
        createdAt: new Date().toISOString()
      };
      users[userIndex].lists.push(newList);
      localStorage.setItem('users', JSON.stringify(users));
      return newList;
    }
    return null;
  }

  adicionarAnimeNaLista(userId, listId, animeId, status = 'planToWatch') {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      const listIndex = users[userIndex].lists.findIndex(list => list.id === listId);
      if (listIndex !== -1) {
        const animeEntry = {
          animeId: animeId,
          status: status, // 'watching', 'completed', 'planToWatch', 'dropped'
          addedAt: new Date().toISOString()
        };
        users[userIndex].lists[listIndex].animes.push(animeEntry);
        localStorage.setItem('users', JSON.stringify(users));
        return animeEntry;
      }
    }
    return null;
  }

  removerAnimeDaLista(userId, listId, animeId) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      const listIndex = users[userIndex].lists.findIndex(list => list.id === listId);
      if (listIndex !== -1) {
        users[userIndex].lists[listIndex].animes =
          users[userIndex].lists[listIndex].animes.filter(anime => anime.animeId !== animeId);
        localStorage.setItem('users', JSON.stringify(users));
        return true;
      }
    }
    return false;
  }

  excluirListaUsuario(userId, listId) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      users[userIndex].lists = users[userIndex].lists.filter(list => list.id !== listId);
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    }
    return false;
  }

  // Avaliações
  avaliarAnime(userId, animeId, rating) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      if (!users[userIndex].ratings) {
        users[userIndex].ratings = {};
      }
      users[userIndex].ratings[animeId] = {
        rating: rating, // 0-5 estrelas
        ratedAt: new Date().toISOString()
      };
      localStorage.setItem('users', JSON.stringify(users));
      return users[userIndex].ratings[animeId];
    }
    return null;
  }

  obterAvaliacaoUsuario(userId, animeId) {
    const users = this.obterTodosUsuarios();
    const user = users.find(user => user.id === userId);
    return user && user.ratings ? user.ratings[animeId] : null;
  }

  removerAvaliacao(userId, animeId) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1 && users[userIndex].ratings) {
      delete users[userIndex].ratings[animeId];
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    }
    return false;
  }

  // Comentários
  adicionarComentario(userId, animeId, commentText) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      if (!users[userIndex].comments) {
        users[userIndex].comments = {};
      }
      if (!users[userIndex].comments[animeId]) {
        users[userIndex].comments[animeId] = [];
      }

      const newComment = {
        id: Date.now(),
        text: commentText,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      users[userIndex].comments[animeId].push(newComment);
      localStorage.setItem('users', JSON.stringify(users));
      return newComment;
    }
    return null;
  }

  atualizarComentario(userId, animeId, commentId, newText) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1 && users[userIndex].comments && users[userIndex].comments[animeId]) {
      const commentIndex = users[userIndex].comments[animeId].findIndex(comment => comment.id === commentId);
      if (commentIndex !== -1) {
        users[userIndex].comments[animeId][commentIndex].text = newText;
        users[userIndex].comments[animeId][commentIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('users', JSON.stringify(users));
        return users[userIndex].comments[animeId][commentIndex];
      }
    }
    return null;
  }

  excluirComentario(userId, animeId, commentId) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1 && users[userIndex].comments && users[userIndex].comments[animeId]) {
      users[userIndex].comments[animeId] = users[userIndex].comments[animeId].filter(comment => comment.id !== commentId);
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    }
    return false;
  }

  obterComentariosUsuario(userId, animeId) {
    const users = this.obterTodosUsuarios();
    const user = users.find(user => user.id === userId);
    return user && user.comments && user.comments[animeId] ? user.comments[animeId] : [];
  }

  obterTodosComentariosDoAnime(animeId) {
    const users = this.obterTodosUsuarios();
    const allComments = [];

    users.forEach(user => {
      if (user.comments && user.comments[animeId]) {
        user.comments[animeId].forEach(comment => {
          allComments.push({
            ...comment,
            username: user.username,
            userId: user.id
          });
        });
      }
    });

    return allComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Método para admin deletar qualquer comentário
  adminExcluirComentario(targetUserId, animeId, commentId) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === targetUserId);
    if (userIndex !== -1 && users[userIndex].comments && users[userIndex].comments[animeId]) {
      users[userIndex].comments[animeId] = users[userIndex].comments[animeId].filter(comment => comment.id !== commentId);
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    }
    return false;
  }

  // Curtidas
  definirCurtidaAnime(userId, animeId, liked) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      if (!users[userIndex].likes) {
        users[userIndex].likes = {};
      }
      users[userIndex].likes[animeId] = {
        liked: liked, // true para gostou, false para não gostou
        likedAt: new Date().toISOString()
      };
      localStorage.setItem('users', JSON.stringify(users));
      return users[userIndex].likes[animeId];
    }
    return null;
  }

  obterCurtidaUsuario(userId, animeId) {
    const users = this.obterTodosUsuarios();
    const user = users.find(user => user.id === userId);
    return user && user.likes ? user.likes[animeId] : null;
  }

  removerCurtida(userId, animeId) {
    const users = this.obterTodosUsuarios();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1 && users[userIndex].likes) {
      delete users[userIndex].likes[animeId];
      localStorage.setItem('users', JSON.stringify(users));
      return true;
    }
    return false;
  }

  // Filtros
  obterAnimesPorCurtida(userId, liked) {
    const user = this.obterTodosUsuarios().find(user => user.id === userId);
    if (!user || !user.likes) return [];

    const animes = this.obterTodosAnimes();
    const likedAnimeIds = Object.keys(user.likes).filter(animeId => user.likes[animeId].liked === liked);

    return animes.filter(anime => likedAnimeIds.includes(anime.id.toString()));
  }

  obterAnimesPorAvaliacao(userId, minRating, maxRating) {
    const user = this.obterTodosUsuarios().find(user => user.id === userId);
    if (!user || !user.ratings) return [];

    const animes = this.obterTodosAnimes();
    const ratedAnimeIds = Object.keys(user.ratings).filter(animeId => {
      const rating = user.ratings[animeId].rating;
      return rating >= minRating && rating <= maxRating;
    });

    return animes.filter(anime => ratedAnimeIds.includes(anime.id.toString()));
  }
}

// Instância global
const dataManager = new DataManager();
