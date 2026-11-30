function confirmarAcaoItem(id, tabela, acao) {
    const desativar = acao === 'desativar';
    const titulo = desativar ? 'Desativar Item' : 'Apagar Item';
    const overlay = document.getElementById('overlay');

    overlay.innerHTML = `
        <div id="bloco-overlay" class="bloco-overlay" style="width:450px">
            <div class="header">
                <span>${titulo}</span>
                <div id="b-line-header-1" class="b-line"></div>
            </div>
            <div id="linha-1" class="linha fim">
                <div id="b-line-del-1" class="b-line centralizado" style="width:100%">
                    Tem certeza que deseja ${desativar ? 'desativar' : 'apagar'} este registro?
                </div>
                <div id="b-line-del-2" class="b-line centralizado" style="width:100%;font-weight:bold"></div>
            </div>
            <div id="linha-2" class="linha fim centralizado">
                <div id="b-line-del-3" class="b-line">
                    <div class="large-button adjust-position flex-center">
                        <a id="cancelarAcao" title="Cancelar" href="#">${rejectSVG}</a>
                    </div>
                </div>
                <div id="h-spacer"></div>
                <div id="b-line-del-4" class="b-line">
                    <div class="large-button adjust-position flex-center">
                        <a id="confirmarAcao" title="Confirmar" href="#">${okSVG}</a>
                    </div>
                </div>
            </div>
        </div>
    `;

    overlay.querySelector('#b-line-del-2').textContent = `» ID ${id} da tabela ${tabela}`;
    overlay.querySelector('#cancelarAcao').addEventListener('click', (event) => {
        event.preventDefault();
        ShowObjectWithEffect('overlay', 0, 'fade', 200);
    });
    overlay.querySelector('#confirmarAcao').addEventListener('click', (event) => {
        event.preventDefault();
        executarAcaoItem(id, tabela, acao);
    });
    ShowObjectWithEffect('overlay', 1, 'fade', 200);
}

function confirmaDesativar(id, tabela) {
    confirmarAcaoItem(id, tabela, 'desativar');
}

function confirmaApagar(id, tabela) {
    confirmarAcaoItem(id, tabela, 'apagar');
}

async function executarAcaoItem(id, tabela, acao) {
    const desativar = acao === 'desativar';
    const titulo = desativar ? 'Desativar Item' : 'Apagar Item';
    const endpoint = desativar ? 'desativar_item.php' : 'apagar_item.php';
    const sucesso = desativar ? 'Item desativado com sucesso!' : 'Item apagado com sucesso!';

    try {
        const response = await fetch(`./includes/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json;charset=UTF-8'
            },
            body: JSON.stringify({ id, tabela })
        });
        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(data.error || 'Erro ao atualizar o registro.');
        }

        const overlay = document.getElementById('overlay');
        overlay.innerHTML = `
            <div id="bloco-overlay" class="bloco-overlay">
                <div class="header">
                    <span>${titulo}</span>
                    <div id="botoes">
                        <div id="b-line-header-1" class="b-line">
                            <div id="fecharOverlay" class="flex-center icon-button margin-bottom rotated-icon">
                                <a title="Fechar" href="#">${addSVG}</a>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="linha-1" class="linha fim">
                    <div id="b-line-1" class="b-line centralizado"></div>
                </div>
                <div id="linha-2" class="linha fim centralizado">
                    <div id="b-line-2" class="b-line">
                        <div class="large-button adjust-position flex-center">
                            <a id="fecharSucesso" title="Ok" href="#">${okSVG}</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
        overlay.querySelector('#b-line-1').textContent = data.message || sucesso;
        overlay.querySelector('#fecharOverlay a').addEventListener('click', (event) => {
            event.preventDefault();
            closeOverlay();
        });
        overlay.querySelector('#fecharSucesso').addEventListener('click', (event) => {
            event.preventDefault();
            closeOverlay();
        });

        atualizarTabela();
        closeTimeout = setTimeout(closeOverlay, 5000);
    } catch (error) {
        alert(error.message);
    }
}

function desativarItem(id, tabela) {
    return executarAcaoItem(id, tabela, 'desativar');
}

function apagarItem(id, tabela) {
    return executarAcaoItem(id, tabela, 'apagar');
}
