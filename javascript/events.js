function handleOverlayClick(event) {
  // Verifica se o clique foi na div #bloco-overlay ou em um de seus filhos
  if (event.target.closest("#bloco-overlay")) {
    return; // Não faz nada se o clique foi na #bloco-overlay
  }
  ShowObjectWithEffect("overlay", 0, "fade", 200);
}

function handleEvent(event) {
  if (event.type === 'keyup' && ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key)) {
    return;
  }

  const isBoxWithValue =
    event.target.classList.contains("box") && event.target.value;
  const isOpenBox = event.target.classList.contains("openBox");
  const isFixedBox = event.target.classList.contains("fixedBox");

  if (
    isBoxWithValue ||
    (isOpenBox && event.target.value !== verificarValor(event.target.id))
  ) {
    showSuggestions(event.target.value, event.target.id);
  }
  if (isFixedBox) {
    let inputBox = event.target.id;
    let $suggestions = $(`#suggestions-${inputBox}`);
    $suggestions.addClass("visivel");
  }
}

function verificarValor(inputId) {
  const $suggestions = $("#suggestions-" + inputId);
  const suggestionValues = $suggestions
    .find("p")
    .map(function () {
      return $(this).text();
    })
    .toArray();
  const inputValue = $("#" + inputId).val();
  return suggestionValues.includes(inputValue);
}

let dashboardEmAtualizacao = false;

async function atualizarDashboard() {
  const caminhoAtual = window.location.pathname;
  const ehIndex = caminhoAtual.endsWith('/') || caminhoAtual.endsWith('/index.php');

  if (!ehIndex) {
    if (window.intervalDashboard) clearInterval(window.intervalDashboard);
    return;
  }

  if (dashboardEmAtualizacao) return;
  dashboardEmAtualizacao = true;

  try {
    try {
      await window.renovaSessao();
    } catch (err) {
      console.error("Erro ao revalidar sessão no Dashboard:", err);
    }

    if (typeof preencherMiniCard === 'function') {
      await Promise.all([
        preencherMiniCard("computadores", "span-computadores"),
        preencherMiniCard("perifericos", "span-perifericos"),
        preencherMiniCard("hardwares", "span-hardwares"),
        preencherMiniCard("softwares", "span-softwares"),
      ]);
    }

    if (typeof carregarCard === 'function' && typeof buscarPersonalizacaoCards === 'function') {
      const prefs = buscarPersonalizacaoCards();
      const blocosPadrao = {
        'bloco-card-1': 'computadores',
        'bloco-card-2': 'so',
        'bloco-card-3': 'situacao',
        'bloco-card-4': 'antivirus'
      };

      await Promise.all(
        Object.entries(blocosPadrao).map(([cardId, nomePadrao]) =>
          carregarCard(prefs[cardId] || nomePadrao, cardId)
        )
      );
    }
  } finally {
    dashboardEmAtualizacao = false;
  }
}


$(document).ready(function () {
  loadAllSVGs()
    .then(() => {
      // Definir nomeTabela
      const queryString = window.location.search;
      const urlParams = new URLSearchParams(queryString);
      nomeTabela = urlParams.get("tabela");

      // Carrega tabela apenas se houver nomeTabela
      if (
        nomeTabela &&
        typeof carregarTabela === "function" &&
        !tabelaCarregada
      ) {
        carregarTabela(nomeTabela).catch((error) => {
          console.error("Erro ao carregar tabela:", error);
        });
        tabelaCarregada = true;
      }

      const cardsContainer = document.querySelector("#cards-container");

      if (cardsContainer) {
        // Carregamento inicial do Dashboard
        atualizarDashboard().then(() => {
          ShowObjectWithEffect("FlexContainer1", 1, "dropup", 200);
          ShowObjectWithEffect("content", 1, "dropright", 200);
          ShowObjectWithEffect("FlexContainer2", 1, "dropdown", 200);
        }).catch((error) => {
          console.error("Erro ao atualizar o Dashboard:", error);
        });

        if (window.intervalDashboard) clearInterval(window.intervalDashboard);
        window.intervalDashboard = setInterval(() => {
          atualizarDashboard().catch((error) => {
            console.error("Erro ao atualizar o Dashboard:", error);
          });
        }, 60 * 1000);
      } else {
        // Só os efeitos visuais caso não seja a index.php
        ShowObjectWithEffect("FlexContainer1", 1, "dropup", 200);
        ShowObjectWithEffect("content", 1, "dropright", 200);
        ShowObjectWithEffect("FlexContainer2", 1, "dropdown", 200);
      }
    })
    .catch((error) => console.error("Erro ao carregar SVGs:", error));

  $(document).on("click", "input", function (event) {
    event.stopPropagation();
    const $this = $(this);
    const valor = $this.val();
    const campoId = $this.attr("id");
    const $suggestions = $("#suggestions-" + campoId);

    $('[id^="suggestions"]').removeClass("visivel");

    const valorExiste = $suggestions
      .find("p")
      .toArray()
      .some((p) => $(p).text() === valor);
    const pExiste = $suggestions.find("p").length;

    if (
      campoId === "tipo-mem" ||
      ["situacao"].includes(campoId) ||
      campoId === "gp-add-user" ||
      campoId === "gp-edit-user"
    ) {
      if (pExiste > 1) {
        $suggestions.addClass("visivel");
      }
    } else if (
      !valorExiste &&
      (valor !== "" || ["marca-proc"].includes(campoId))
    ) {
      $suggestions.addClass("visivel");
    }
  });

  $(document).click(function (event) {
    // Adiciona um evento de clique ao documento
    if (
      !$('[id^="suggestions"]').is(event.target) &&
      $('[id^="suggestions"]').has(event.target).length === 0
    ) {
      // Se o clique não foi em um elemento de sugestões ou dentro de um elemento de sugestões
      $('[id^="suggestions"]').removeClass("visivel"); // Remove a classe 'visivel' de todos os elementos de sugestões
    }
  });

  document.addEventListener("click", handleEvent);
  document.addEventListener("keyup", handleEvent);
  // Adiciona eventos de clique e tecla pressionada ao documento

  var buscarElemento = document.getElementById("buscar");
  if (buscarElemento) {
    buscarElemento.addEventListener("click", function (event) {
      event.preventDefault(); // Evita o comportamento padrão do formulário
      buscarTabela();
    });
  }
  const formularioBusca = document.getElementById("filtro-form");
  if (formularioBusca) {
    formularioBusca.addEventListener("submit", function (event) {
      event.preventDefault();
      buscarTabela();
    });
  }
});

document.addEventListener("focusout", function (event) {
  if (event.target.classList.contains("unity")) {
    let valor = event.target.value.trim();

    // Primeiro, garantir o espaço entre o número e a unidade
    valor = valor.replace(/(\d)([a-zA-Z]+)/, "$1 $2").toUpperCase();

    // Depois, adicionar a unidade se ainda não tiver
    if (!/^\d+\s*(GB|MB)$/i.test(valor)) {
      let numero = parseInt(valor, 10);
      if (numero > 63) {
        valor += " MB";
      } else {
        valor += " GB";
      }
    }

    // Atualiza o valor do campo
    event.target.value = valor;
  }
});

// Adiciona um evento para remover todos os espaços quando o input perde o foco
document.addEventListener("focusout", function (event) {
  if (event.target.classList.contains("trim")) {
    event.target.value = event.target.value.replace(/\s+/g, "");
  }
});

// Adiciona um evento para remover espaços quando o input perde o foco
document.addEventListener("focusout", function (event) {
  if (event.target.classList.contains("input")) {
    event.target.value = event.target.value.trim();
  }
});

// Observador para detectar novos inputs adicionados dinamicamente
const overlayObserver = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.attributeName === "style") {
      var overlay = document.getElementById("overlay");
      if (overlay && getComputedStyle(overlay).display !== "none") {
        var avatar1 = document.getElementById("avatar1");
        if (avatar1) {
          selectImage(avatar1);
        }
      }
    }
  });
});

// Assumindo que a div do overlay tem o ID 'overlay'
const overlayElement = document.getElementById("overlay");
overlayObserver.observe(overlayElement, { attributes: true });

const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1 && node.matches("input.trim")) {
        node.addEventListener("focusout", function () {
          this.value = this.value.replace(/\s+/g, "");
        });
      }
      if (node.nodeType === 1 && node.matches("input.trim")) {
        node.addEventListener("focusout", function () {
          this.value = this.value.trim();
        });
      }
    });

    // Novo código para verificar se avatar1 foi adicionado
    if (mutation.addedNodes.length > 0) {
      var avatar1 = document.getElementById("avatar1");
      if (avatar1) {
        selectImage(avatar1);
        observer.disconnect(); // Desconecta o observer após encontrar o elemento
      }
    }
  });
});

// Configura o observador para monitorar mudanças no DOM
observer.observe(document.body, { childList: true, subtree: true });
galleryObserver.observe(document.body, { childList: true, subtree: true });

window.onload = buscaSessaoPhp;

const topoButton = document.getElementById("topo"); // Seleciona o botão com ID 'topo'
const addButton = document.getElementById("adicionar"); // Seleciona o botão com ID 'adicionar'

window.addEventListener(
  "scroll",
  () => {
    if (window.scrollY > 100) {
      topoButton.classList.remove("botao-oculto");
      if (addButton) {
        addButton.style.bottom = "113px";
      }
    } else {
      topoButton.classList.add("botao-oculto");
      if (addButton) {
        addButton.style.bottom = "50px";
      }
    }
  },
  { passive: true }
);

document.addEventListener("input", function (event) {
  if (event.target && event.target.id === "tam-add-hd") {
    event.target.value = event.target.value.replace(/[^0-9,]/g, "");
  }
});

(function () {
  const sessionTimeout = 900; // 15 minutos
  const renewalInterval = 60 * 1000;
  let timeoutHandle = null;
  let sessionExpired = false;
  let lastRenewalAt = 0;
  let renewalRequest = null;

  function redirectToLogin() {
    if (sessionExpired) return; // evita múltiplos alerts
    sessionExpired = true;
    window.location.href = 'login.php?error=locked';
  }

  function scheduleSessionTimeout(expiresBy) {
    clearTimeout(timeoutHandle);
    timeoutHandle = setTimeout(
      redirectToLogin,
      Math.max(0, expiresBy * 1000 - Date.now())
    );
  }

  function renewSession() {
    if (sessionExpired) return Promise.resolve(false);
    if (Date.now() - lastRenewalAt < renewalInterval) {
      return Promise.resolve(true);
    }
    if (renewalRequest) return renewalRequest;

    renewalRequest = fetch('./includes/renova_sessao.php', {
      method: 'POST',
      keepalive: true
    })
      .then(async response => {
        if (response.status === 401) {
          redirectToLogin();
          return false;
        }
        if (!response.ok) {
          throw new Error(`Sessão não renovada, status: ${response.status}`);
        }

        const data = await response.json();
        const expiresBy = Number(data.expires_by);
        if (!Number.isFinite(expiresBy) || expiresBy <= 0) {
          throw new Error('Resposta inválida ao renovar a sessão');
        }

        lastRenewalAt = Date.now();
        scheduleSessionTimeout(expiresBy);
        return true;
      })
      .catch(error => {
        console.error('Erro ao renovar sessão:', error);
        return false;
      })
      .finally(() => {
        renewalRequest = null;
      });

    return renewalRequest;
  }

  function renewAfterActivity() {
    if (!sessionExpired && Date.now() - lastRenewalAt >= renewalInterval) {
      renewSession();
    }
  }

  window.renovaSessao = renewSession;
  scheduleSessionTimeout(Math.floor(Date.now() / 1000) + sessionTimeout);

  // Eventos que indicam atividade
  ['click', 'mousemove', 'keydown', 'scroll', 'touchstart'].forEach(eventName => {
    document.addEventListener(eventName, renewAfterActivity);
  });

  renewSession();
})();

// Estado das seleções por input
const _suggestionState = new Map();

document.addEventListener('keydown', function (e) {
  // apenas quando estamos em um input e pressionando as teclas relevantes
  const keys = ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'];
  if (!keys.includes(e.key)) return;

  const active = document.activeElement;
  if (!active || !active.id) return;

  const inputId = active.id;
  const suggestionsEl = document.getElementById(`suggestions-${inputId}`);
  if (!suggestionsEl || !suggestionsEl.classList.contains('visivel')) return;

  const items = Array.from(suggestionsEl.querySelectorAll('p'));
  if (!items.length) return;

  e.preventDefault();

  let idx = _suggestionState.get(inputId) ?? -1;

  if (e.key === 'ArrowDown') {
    idx = (idx + 1) % items.length;
    _suggestionState.set(inputId, idx);
  } else if (e.key === 'ArrowUp') {
    idx = (idx - 1 + items.length) % items.length;
    _suggestionState.set(inputId, idx);
  } else if (e.key === 'Escape') {
    suggestionsEl.classList.remove('visivel');
    _suggestionState.delete(inputId);
    return;
  } else if (e.key === 'Enter') {
    // se nenhum item estiver selecionado, escolhe o primeiro
    if (idx < 0) {
      items[0].click();
    } else {
      items[idx].click();
    }
    // limpa estado após escolher
    _suggestionState.delete(inputId);
    return;
  }

  // atualiza classe visual "selected"
  items.forEach((el, i) => {
    if (i === idx) {
      el.classList.add('selected');
      // garante que esteja visível no scroll do container
      el.scrollIntoView({ block: 'nearest' });
    } else {
      el.classList.remove('selected');
    }
  });
});

// Quando as sugestões são escondidas por clique fora, limpa o estado
$(document).click(function (event) {
  if (
    !$('[id^="suggestions"]').is(event.target) &&
    $('[id^="suggestions"]').has(event.target).length === 0
  ) {
    $('[id^="suggestions"]').removeClass('visivel');
    _suggestionState.clear();
  }
});

// controla se o último foco veio do teclado (Tab) ou do mouse
let lastInteractionWasKeyboard = false;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') lastInteractionWasKeyboard = true;
});
document.addEventListener('mousedown', () => {
  lastInteractionWasKeyboard = false;
});

// Abre sugestões também ao focar por TAB (não quando foco por clique)
$(document).on('focusin', 'input', function (event) {
  // só abre quando o foco veio do teclado (Tab)
  if (!lastInteractionWasKeyboard) return;

  event.stopPropagation();
  const $this = $(this);
  const valor = $this.val();
  const campoId = $this.attr('id');
  const $suggestions = $('#suggestions-' + campoId);

  // fecha outras caixas
  $('[id^="suggestions"]').removeClass('visivel');

  const valorExiste = $suggestions
    .find('p')
    .toArray()
    .some((p) => $(p).text() === valor);
  const pExiste = $suggestions.find('p').length;

  if (
    campoId === 'tipo-mem' ||
    ['situacao'].includes(campoId) ||
    campoId === 'gp-add-user' ||
    campoId === 'gp-edit-user'
  ) {
    if (pExiste > 1) {
      $suggestions.addClass('visivel');
    }
  } else if (!valorExiste && (valor !== '' || ['marca-proc'].includes(campoId))) {
    $suggestions.addClass('visivel');
  }
});

function ajustarFonte(container, span) {
  container.style.fontSize = '10px';

  const altura = container.clientHeight;
  let tamanho = altura * 0.9; // 90% da altura

  container.style.fontSize = tamanho + 'px';

  while (
    (span.scrollWidth > container.clientWidth ||
     span.scrollHeight > container.clientHeight) &&
    tamanho > 0
  ) {
    tamanho--;
    container.style.fontSize = tamanho + 'px';
  }

  return tamanho;
}

function atualizarGrupos() {
  const spans = document.querySelectorAll('.fit-text');
  const grupos = {};

  spans.forEach(span => {
    const container = span.parentElement;
    if (!container) return;

    const classe = container.classList[0];
    if (!grupos[classe]) grupos[classe] = [];
    grupos[classe].push({ container, span });
  });

  Object.keys(grupos).forEach(classe => {
    const elementos = grupos[classe];
    const tamanhos = [];

    elementos.forEach(({ container, span }) => {
      const tamanho = ajustarFonte(container, span);
      tamanhos.push(tamanho);
    });

    const menor = Math.min(...tamanhos);

    elementos.forEach(({ container }) => {
      container.style.fontSize = menor + 'px';
    });
  });
}

// OBSERVADOR QUE REAGE A QUALQUER MUDANÇA REAL DE TAMANHO
const fontObserver = new ResizeObserver(() => {
  atualizarGrupos();
});

// OBSERVA TODOS OS CONTAINERS
document.querySelectorAll('.fit-text').forEach(span => {
  const container = span.parentElement;
  if (container) fontObserver.observe(container);
});

// roda uma vez no início
window.addEventListener('load', atualizarGrupos);

// Cancela o temporizador se o usuário mudar de página
window.addEventListener("beforeunload", () => {
  if (window.intervalDashboard) {
    clearInterval(window.intervalDashboard);
  }
});