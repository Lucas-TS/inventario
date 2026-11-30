let dadosTabela = [];
let colunasSelecionadas = [];
let todasColunas = [];
let termoBuscaAtivo = "";
let nomeTabela = "";
const colunasNaoExibirPorPadrao = [
  "Geração",
  "Socket",
  "Seguimento",
  "P-Cores",
  "E-Cores",
  "Turbo",
  "Garantia",
  "Antivirus",
  "Rede",
  "IP",
  "Inclusão",
  "Atualizado",
  "Rede",
  "Wi-Fi",
  "MAC Wi-Fi",
  "Office",
];
let preferenciasAtuais = {
  colunas: [],
  resultadosPorPagina: 25,
  filtroAtivo: true,
  filtroInativo: false,
};
let ordenacaoAtual = { coluna: null, ordem: null };
let paginaAtual = 1;
let paginaCarregada = false;
const correspondenciaUnidades = {
  Clock: " Ghz", // gigahertz
  Turbo: " Ghz", // gigahertz
  "Tamanho da Tela": ' "', // polegadas
};
let detalhes = {
  svg: "",
  texto: "",
  cor: "#000000",
};

async function carregarTabela(
  nomeTabela,
  pagina = 1,
  resultadosPorPagina = 25
) {
  try {
    let tabelaPreferencias = nomeTabela;
    let tabelaFonte = nomeTabela;

    if (nomeTabela === "computadores") {
      nomeTabela += "&tipo=0";
    } else if (nomeTabela === "notebooks") {
      tabelaFonte = "computadores";
      nomeTabela = "computadores&tipo=1";
    } else if (nomeTabela === "servidores") {
      tabelaFonte = "computadores";
      nomeTabela = "computadores&tipo=2";
    }

    if (!(await verificarSeTabelaExiste(tabelaFonte))) {
      document.getElementById("tabela").innerHTML =
        'A tabela "' + tabelaFonte + '" não existe!';
      return;
    }
    let response = await fetch(
      `./includes/cria_tabela.php?tabela=${nomeTabela}`
    );
    if (!response.ok) throw new Error("Erro ao carregar a tabela.");
    let data = await response.text();
    try {
      dadosTabela = JSON.parse(data);
    } catch (error) {
      throw new Error(
        "Erro ao processar os dados da tabela: " + error.message
      );
    }
    if (!Array.isArray(dadosTabela)) {
      throw new Error("Os dados da tabela possuem um formato inválido.");
    }
    todasColunas = dadosTabela.length ? Object.keys(dadosTabela[0]) : [];
    preferenciasAtuais = normalizarPreferencias(
      carregarPreferencias(tabelaPreferencias),
      tabelaPreferencias
    );
    renderizarTabela(
      dadosTabela,
      pagina,
      preferenciasAtuais.resultadosPorPagina,
      preferenciasAtuais.colunas,
      todasColunas
    );
  } catch (error) {
    console.error("Erro ao carregar tabela:", error);
    document.getElementById("tabela").innerHTML =
      "Erro ao carregar a tabela. Por favor, tente novamente mais tarde.";
  }
}

async function verificarSeTabelaExiste(nomeTabela) {
  try {
    let response = await fetch("./includes/conecta_db.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        tabela: nomeTabela,
        funcao: "teste",
      }),
    });

    if (!response.ok)
      throw new Error("Erro ao verificar a existência da tabela.");

    let textResponse = await response.text();
    return textResponse.trim() === "true";
  } catch (error) {
    alert(error.message);
    return false;
  }
}

window.addEventListener("load", function () {
  paginaCarregada = true;
});

document.addEventListener("themechange", () => {
  document.querySelectorAll(".span-situacao[data-cor-base]").forEach((texto) => {
    const cor = corPorTema(texto.dataset.corBase);
    texto.style.color = cor;
  });
  document.querySelectorAll("svg[data-cor-base]").forEach((icone) => {
    icone.setAttribute("fill", corPorTema(icone.dataset.corBase));
  });
});

function colorirSvg(svg, corBase) {
  return svg.replace(/<svg\b([^>]*)>/i, (tag, atributos) => {
    const atributosSemCor = atributos.replace(/\sfill=(["']).*?\1/i, "");
    return `<svg${atributosSemCor} fill="${corPorTema(corBase)}" data-cor-base="${corBase}">`;
  });
}

function carregarPreferencias(nomeTabela) {
  const preferenciasSalvas = localStorage.getItem(`preferencias_${nomeTabela}`);
  if (preferenciasSalvas) {
    try {
      return JSON.parse(preferenciasSalvas);
    } catch (error) {
      console.error("Erro ao processar as preferências salvas:", error);
      localStorage.removeItem(`preferencias_${nomeTabela}`);
    }
  }
  return null;
}

function obterColunasPadrao(tabela = nomeTabela) {
  const colunasOcultas = [...colunasNaoExibirPorPadrao];
  if (tabela === "computadores") {
    colunasOcultas.push("Marca", "Modelo", "GPU");
  } else if (tabela === "notebooks") {
    colunasOcultas.push("GPU", "Monitor");
  } else if (tabela === "servidores") {
    colunasOcultas.push("GPU");
  }
  return todasColunas.filter((coluna) => !colunasOcultas.includes(coluna));
}

function normalizarPreferencias(preferencias, tabela) {
  const padrao = {
    colunas: obterColunasPadrao(tabela),
    resultadosPorPagina: 25,
    filtroAtivo: true,
    filtroInativo: false,
  };
  if (!preferencias || typeof preferencias !== "object") return padrao;

  const valorPagina = preferencias.resultadosPorPagina;
  const paginaNumerica = Number(valorPagina);
  const resultadosPorPagina = valorPagina === "todos"
    ? "todos"
    : [10, 25, 50, 100].includes(paginaNumerica)
      ? paginaNumerica
      : padrao.resultadosPorPagina;

  return {
    colunas: Array.isArray(preferencias.colunas)
      ? preferencias.colunas.filter((coluna) => todasColunas.includes(coluna))
      : padrao.colunas,
    resultadosPorPagina,
    filtroAtivo: preferencias.filtroAtivo !== false,
    filtroInativo: preferencias.filtroInativo === true,
  };
}

function formatarMAC(enderecoMAC) {
  return enderecoMAC.match(/.{1,2}/g).join(":");
}

function criarTabela(dados, colunasSelecionadas = null, todasColunas) {
  const colunasExcetoAtivoEId = todasColunas.filter(
    (coluna) => coluna.toLowerCase() !== "ativo" && coluna !== "id_link"
  );
  const todasColunasExibidas = colunasExcetoAtivoEId.every((coluna) =>
    colunasSelecionadas.includes(coluna)
  );

  const tabela = document.createElement("table");
  tabela.classList = "tabela-lista";

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  const colunas = colunasSelecionadas || Object.keys(dados[0]);

  colunas.forEach((coluna, indice) => {
    const th = document.createElement("th");
    th.dataset.coluna = coluna;
    if (coluna === "Ativo") {
      th.style.width = "70px";
    }
    // Criar SVG manualmente
    const setaSVGWrapper = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg"
    );
    setaSVGWrapper.setAttribute("viewBox", "0 0 12 24");
    setaSVGWrapper.setAttribute("class", "icon");

    const path1 = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path"
    );
    path1.setAttribute("id", "primary");
    path1.setAttribute("class", "ordem");
    path1.setAttribute(
      "d",
      "M 4.461298,0.73682249 0.27817068,6.8551356 A 1.9547326,1.9547326 0 0 0 1.6269362,9.7872345 H 9.993192 A 1.9547326,1.9547326 0 0 0 11.341957,6.8551356 L 7.15883,0.73682249 a 1.6028807,1.6028807 0 0 0 -2.697532,0 z"
    );

    const path2 = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path"
    );
    path2.setAttribute("id", "secondary");
    path2.setAttribute("class", "ordem");
    path2.setAttribute(
      "d",
      "m 7.15883,22.713998 4.183127,-6.098766 A 1.9547326,1.9547326 0 0 0 9.993192,13.683133 H 1.6269362 A 1.9547326,1.9547326 0 0 0 0.27817068,16.615232 L 4.461298,22.713998 a 1.6028807,1.6028807 0 0 0 2.697532,0 z"
    );

    setaSVGWrapper.appendChild(path1);
    setaSVGWrapper.appendChild(path2);

    path1.addEventListener("click", () => {
      ordenarTabela(coluna, "asc");
    });

    path2.addEventListener("click", () => {
      ordenarTabela(coluna, "desc");
    });

    th.appendChild(setaSVGWrapper);

    // Adicionar o título da coluna após as setas
    const titulo = document.createTextNode(coluna);
    th.appendChild(titulo);
    headerRow.appendChild(th);
  });

  const thAcoes = document.createElement("th");
  thAcoes.textContent = "Ações";
  headerRow.appendChild(thAcoes);
  thead.appendChild(headerRow);
  tabela.appendChild(thead);

  const tbody = document.createElement("tbody");
  dados.forEach((linha) => {
    const tr = document.createElement("tr");

    colunas.forEach((coluna) => {
      const td = document.createElement("td");
      let valor = linha[coluna] || "-";
      if (coluna.toLowerCase().includes("mac")) {
        valor = formatarMAC(valor);
      }
      if (coluna === "Situação") {
        obterDetalhesSituacao(linha[coluna]);
        const corSituacao = corPorTema(detalhes.cor);
        const svgComCor = colorirSvg(detalhes.svg, detalhes.cor);
        td.innerHTML = `
                  <div class="situacao">
                  ${svgComCor} 
                  <span class="span-situacao" data-cor-base="${detalhes.cor}" style="color: ${corSituacao};">${detalhes.texto}</span>
                  </div>`;
      } else if (coluna === "Grupo") {
        valor = linha[coluna] === "0" ? "Usuários" : "Administradores";
        td.textContent = valor;
      } else if (coluna === "Ativo") {
        const corBase = linha[coluna] === "0" ? "#FF0000" : "#008000";
        const icone = linha[coluna] === "0" ? inativoSVG : ativoSVG;
        valor = colorirSvg(icone, corBase);
        td.innerHTML = valor;
      } else if (coluna === "Wi-Fi" || coluna === "Antivirus") {
        valor = linha[coluna] === "0" ? "Não" : "Sim";
        td.innerHTML = valor;
      } else if (coluna === "Rede") {
        valor = linha[coluna] === "0" ? "Onboard" : "Offboard";
        td.innerHTML = valor;
      } else {
        if (correspondenciaUnidades[coluna]) {
          valor += ` ${correspondenciaUnidades[coluna]}`;
        }
        if (
          coluna === "SSD" ||
          coluna === "HD" ||
          coluna === "Monitor"
        ) {
          valor = valor.replace(/\n/g, "<br>");
          td.innerHTML = valor;
        } else {
          td.textContent = valor;
        }
      }
      tr.appendChild(td);
    });

    const tdAcoes = document.createElement("td");
    tdAcoes.classList = "acoes";

    // Condicionar a inclusão do link "Ver detalhes"
    tdAcoes.innerHTML = `<a title="Ver detalhes" class="icone-acao" onclick="verItem(${linha.id_link}, '${nomeTabela}')">${viewSVG}</a>`;

    if (nomeTabela === "notebooks" || nomeTabela === "servidores") {
      nomeTabelaAcao = "computadores";
    } else {
      nomeTabelaAcao = nomeTabela;
    }

    tdAcoes.innerHTML += `
              <a title="Editar" class="icone-acao" onclick="exibirOverlayEditar(${linha.id_link}, '${nomeTabela}')">${editSVG}</a>
              <a title="Apagar" class="icone-acao apagar" onclick="confirmaApagar(${linha.id_link}, '${nomeTabelaAcao}')">${delSVG}</a>
          `;

    tr.appendChild(tdAcoes);
    tbody.appendChild(tr);
  });

  tabela.appendChild(tbody);
  return tabela;
}

function ordenarTabela(coluna, ordem) {
  ordenacaoAtual = { coluna, ordem };
  renderizarTabela(
    dadosTabela,
    1,
    preferenciasAtuais.resultadosPorPagina,
    preferenciasAtuais.colunas,
    todasColunas
  );
}

function criarPaginacao(total, paginaAtual, resultadosPorPagina) {
  const totalPaginas =
    resultadosPorPagina === "todos"
      ? 1
      : Math.ceil(total / resultadosPorPagina);
  const fragment = document.createDocumentFragment();

  const criarDivComLink = (svg, pagina, classeDiv, classeLink, title) => {
    const div = document.createElement("div");
    div.className = classeDiv;
    div.innerHTML = svg;

    const link = document.createElement("a");
    link.href = "#";
    link.className = classeLink;
    link.title = title;
    link.onclick = () => {
      renderizarTabela(
        dadosTabela,
        pagina,
        resultadosPorPagina,
        preferenciasAtuais.colunas,
        todasColunas
      );
      return false;
    };

    link.appendChild(div);
    return link;
  };

  if (paginaAtual > 1) {
    if (paginaAtual > 2) {
      fragment.appendChild(
        criarDivComLink(
          primeiraSVG,
          1,
          "botao-seta primeira",
          "primeira",
          "Primeira página"
        )
      );
    }
    fragment.appendChild(
      criarDivComLink(
        anteriorSVG,
        paginaAtual - 1,
        "botao-seta anterior",
        "anterior",
        "Página anterior"
      )
    );
  }

  for (
    let i = Math.max(1, paginaAtual - 2);
    i <= Math.min(totalPaginas, paginaAtual + 2);
    i++
  ) {
    if (i === paginaAtual) {
      const div = document.createElement("div");
      div.className = "botao-atual";
      div.textContent = i;
      fragment.appendChild(div);
    } else {
      fragment.appendChild(
        criarDivComLink(i, i, "botao-numero", "numero", `Página ${i}`)
      );
    }
  }

  if (paginaAtual < totalPaginas) {
    fragment.appendChild(
      criarDivComLink(
        proximoSVG,
        paginaAtual + 1,
        "botao-seta proxima",
        "proxima",
        "Próxima página"
      )
    );
    if (paginaAtual < totalPaginas - 1) {
      fragment.appendChild(
        criarDivComLink(
          ultimaSVG,
          totalPaginas,
          "botao-seta ultima",
          "ultima",
          "Última página"
        )
      );
    }
  }

  return fragment;
}

function criarMensagemPaginacao(total, paginaAtual, resultadosPorPagina) {
  const info = document.createElement("div");
  info.className = "paginacao-info";

  if (resultadosPorPagina === "todos") {
    info.textContent = `Exibindo todos os ${total} resultados.`;
  } else if (total === 0) {
    info.textContent = "Nenhum resultado encontrado.";
  } else {
    const inicio = (paginaAtual - 1) * resultadosPorPagina + 1;
    const fim = Math.min(paginaAtual * resultadosPorPagina, total);
    info.textContent = `Exibindo resultados de ${inicio} a ${fim} de um total de ${total}.`;
  }

  return info;
}

function mudarResultadosPorPagina(resultadosPorPagina) {
  preferenciasAtuais.resultadosPorPagina = resultadosPorPagina === "todos"
    ? "todos"
    : Number(resultadosPorPagina);
  renderizarTabela(
    dadosTabela,
    1,
    preferenciasAtuais.resultadosPorPagina,
    preferenciasAtuais.colunas,
    todasColunas
  );
}

function mudarColunasSelecionadas(colunasSelecionadas) {
  preferenciasAtuais.colunas = colunasSelecionadas;
  renderizarTabela(
    dadosTabela,
    1,
    preferenciasAtuais.resultadosPorPagina,
    preferenciasAtuais.colunas,
    todasColunas
  );
}

function renderizarTabela(
  dados,
  pagina,
  resultadosPorPagina,
  colunasSelecionadas = null,
  todasColunas = []
) {
  const dadosFiltrados = dados.filter((item) => {
    const correspondeBusca =
      !termoBuscaAtivo ||
      Object.values(item).some(
        (valor) =>
          valor != null &&
          valor.toString().toLocaleLowerCase("pt-BR").includes(termoBuscaAtivo)
      );
    if (!correspondeBusca) return false;

    if (preferenciasAtuais.filtroAtivo && preferenciasAtuais.filtroInativo) {
      return true;
    } else if (preferenciasAtuais.filtroAtivo) {
      return item.Ativo === "1";
    } else if (preferenciasAtuais.filtroInativo) {
      return item.Ativo === "0";
    }
    return false;
  });

  if (ordenacaoAtual.coluna) {
    const { coluna, ordem } = ordenacaoAtual;
    dadosFiltrados.sort((a, b) => {
      const valorA = a[coluna];
      const valorB = b[coluna];
      if (valorA == null && valorB == null) return 0;
      if (valorA == null) return ordem === "asc" ? -1 : 1;
      if (valorB == null) return ordem === "asc" ? 1 : -1;

      const numeroA = Number(valorA);
      const numeroB = Number(valorB);
      const comparacao =
        valorA !== "" &&
        valorB !== "" &&
        Number.isFinite(numeroA) &&
        Number.isFinite(numeroB)
          ? numeroA - numeroB
          : String(valorA).localeCompare(String(valorB), "pt-BR", {
              numeric: true,
              sensitivity: "base",
            });
      return ordem === "asc" ? comparacao : -comparacao;
    });
  }

  const total = dadosFiltrados.length;
  const tamanhoPagina =
    resultadosPorPagina === "todos" ? total || 1 : Number(resultadosPorPagina);
  const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));
  pagina = Math.min(Math.max(1, Number(pagina) || 1), totalPaginas);
  paginaAtual = pagina;
  const startIndex = (pagina - 1) * tamanhoPagina;
  const endIndex =
    resultadosPorPagina === "todos" ? total : startIndex + tamanhoPagina;
  const dadosPagina = dadosFiltrados.slice(startIndex, endIndex);

  const dadosComId = dadosPagina.map((item) => {
    const itemComId = { id_link: item.ID };
    (colunasSelecionadas || []).forEach((coluna) => {
      itemComId[coluna] = item[coluna];
    });
    return itemComId;
  });

  const tabela = criarTabela(
    dadosComId,
    colunasSelecionadas || [],
    todasColunas
  );
  document.getElementById("tabela").innerHTML = "";
  document.getElementById("tabela").appendChild(tabela);
  if (ordenacaoAtual.coluna) {
    const th = Array.from(tabela.querySelectorAll("[data-coluna]")).find(
      (elemento) => elemento.dataset.coluna === ordenacaoAtual.coluna
    );
    const seta =
      th &&
      th.querySelector(
        ordenacaoAtual.ordem === "asc" ? "#primary" : "#secondary"
      );
    if (seta) seta.classList.add("ativa");
  }

  const resultadoContainer = document.getElementById("resultados");
  resultadoContainer.innerHTML = "";

  const textoResultado = criarMensagemPaginacao(
    total,
    pagina,
    resultadosPorPagina
  );
  resultadoContainer.appendChild(textoResultado);

  const paginacaoContainer = document.getElementById("paginacao");
  paginacaoContainer.innerHTML = "";

  if (resultadosPorPagina !== "todos") {
    const paginacao = criarPaginacao(total, pagina, resultadosPorPagina);
    paginacaoContainer.appendChild(paginacao);
  }
}

function buscarTabela() {
  termoBuscaAtivo = document
    .getElementById("input-busca")
    .value.trim()
    .toLocaleLowerCase("pt-BR");
  renderizarTabela(
    dadosTabela,
    1,
    preferenciasAtuais.resultadosPorPagina,
    preferenciasAtuais.colunas,
    todasColunas
  );
}

function obterDetalhesSituacao(situacao) {
  return new Promise((resolve) => {
    switch (situacao) {
      case "0":
        detalhes.svg = okSVG;
        detalhes.texto = "Em uso";
        detalhes.cor = "#008000";
        break;
      case "1":
        detalhes.svg = infoSVG;
        detalhes.texto = "Distribuir";
        detalhes.cor = "#2196F3";
        break;
      case "2":
        detalhes.svg = esperaSVG;
        detalhes.texto = "Aguardando peças";
        detalhes.cor = "#FF9800";
        break;
      case "3":
        detalhes.svg = binSVG;
        detalhes.texto = "Descarregar";
        detalhes.cor = "#7E57C2";
        break;
      case "4":
        detalhes.svg = bloqueadoSVG;
        detalhes.texto = "Bloqueado";
        detalhes.cor = "#FF0000";
        break;
      case "5":
        detalhes.svg = disponivelSVG;
        detalhes.texto = "Disponivel";
        detalhes.cor = "#01CF73";
        break;
      case "6":
        detalhes.svg = cauteladoSVG;
        detalhes.texto = "Cautelado";
        detalhes.cor = "#888888";
        break;
      default:
        detalhes.svg = "";
        detalhes.texto = "";
        detalhes.cor = "#000000";
    }
    resolve(detalhes);
  });
}

function aplicarFiltros() {
  const checkboxes = document.querySelectorAll(
    '#formCheckboxes input[name="colunas"]:checked'
  );
  const colunasSelecionadas = Array.from(checkboxes).map((cb) => cb.value);
  const valorPagina = document.getElementById(
    "resultadosPorPaginaOverlay"
  ).value;
  preferenciasAtuais = {
    colunas: colunasSelecionadas,
    resultadosPorPagina: valorPagina === "todos" ? "todos" : Number(valorPagina),
    filtroAtivo: document.getElementById("filtro-ativo").checked,
    filtroInativo: document.getElementById("filtro-inativo").checked,
  };
  salvarConfiguracaoTabela();
  renderizarTabela(
    dadosTabela,
    1,
    preferenciasAtuais.resultadosPorPagina,
    preferenciasAtuais.colunas,
    todasColunas
  );
  closeOverlay(true);
}

function salvarConfiguracaoTabela(tabela = nomeTabela) {
  if (!tabela) return;
  localStorage.setItem(`preferencias_${tabela}`, JSON.stringify(preferenciasAtuais));
}

function restaurarConfiguracaoPadrao() {
  preferenciasAtuais = {
    colunas: obterColunasPadrao(),
    resultadosPorPagina: 25,
    filtroAtivo: true,
    filtroInativo: false,
  };
  localStorage.removeItem(`preferencias_${nomeTabela}`);
  termoBuscaAtivo = "";
  ordenacaoAtual = { coluna: null, ordem: null };
  const campoBusca = document.getElementById("input-busca");
  if (campoBusca) campoBusca.value = "";
  renderizarTabela(
    dadosTabela,
    1,
    preferenciasAtuais.resultadosPorPagina,
    preferenciasAtuais.colunas,
    todasColunas
  );
  closeOverlay(true);
}

let tabelaCarregada = false;