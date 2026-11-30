# Sistema de Controle de Inventário

Aplicação web para registrar e consultar computadores e os componentes associados a cada equipamento. A interface está em português e foi construída com PHP, MySQL/MariaDB, JavaScript e CSS, sem gerenciador de dependências PHP.

## O que o sistema faz

- Exibe um painel com totais e informações recentes do inventário.
- Cadastra e edita computadores, notebooks e servidores.
- Associa processadores, placas de vídeo, armazenamento, monitores e softwares aos equipamentos.
- Mantém listas de componentes e outros cadastros auxiliares.
- Permite pesquisar, filtrar, ordenar e paginar registros.
- Controla o acesso por login e sessão; o grupo administrativo também pode gerenciar usuários.
- Permite alternar entre tema claro e escuro e escolher entre os esquemas azul, vermelho, verde e roxo; as preferências ficam salvas neste navegador e também estão disponíveis na tela de login.

## Como os dados se relacionam

- `computadores` guarda os dados principais de cada equipamento. A coluna `tipo` distingue computador, notebook e servidor.
- `lista_processador`, `lista_placa_video`, `lista_hd`, `lista_ssd`, `lista_monitor`, `lista_so` e `lista_office` são catálogos de itens selecionáveis.
- Tabelas `assoc_*` ligam os equipamentos aos itens dos catálogos. Por exemplo, `assoc_ssd` relaciona um computador a um SSD e registra informações da associação.
- `users` contém as contas de acesso. `secao`, `militares` e `pg` guardam cadastros auxiliares usados no inventário.

As relações entre as tabelas e a estrutura completa do banco estão em [`db/inventario.sql`](db/inventario.sql).

## Estrutura do projeto

| Caminho | Responsabilidade |
| --- | --- |
| `index.php` | Painel inicial após autenticação. |
| `login.php` | Tela de entrada do sistema. |
| `lista.php` | Tela de listagem, pesquisa e acesso aos cadastros. |
| `add_pc.php`, `add_notebook.php` | Formulários de inclusão de equipamentos. |
| `edit_pc.php`, `edit_notebook.php` | Formulários de edição de equipamentos. |
| `includes/` | Sessão, conexão com o banco, consultas e operações de gravação. |
| `cards/` | Dados usados pelos cartões e gráficos do painel. |
| `overlay/` | Formulários auxiliares carregados em sobreposições. |
| `javascript/` | Interações, validações de formulário, tabelas e gráficos. |
| `css/` e `images/` | Estilos e recursos visuais. |
| `db/inventario.sql` | Exportação do esquema e de dados iniciais do banco. |

### Fluxo de uma operação

1. O navegador abre uma página PHP ou envia uma solicitação a um endpoint em `includes/`.
2. As páginas internas verificam a sessão por meio de `includes/valida_sessao.php`.
3. Os endpoints consultam ou alteram o MySQL/MariaDB e devolvem uma página, um redirecionamento ou JSON para o JavaScript.
4. A listagem é montada no navegador com os dados retornados por `includes/cria_tabela.php`; os formulários de equipamento gravam em `includes/inserir_pc.php` e `includes/editar_pc.php`.

## Executar localmente no Windows com WampServer

1. Instale/inicie o WampServer com Apache e MySQL ou MariaDB.
2. Coloque o projeto em `C:\wamp64\www\inventario` (ou ajuste o endereço nos passos seguintes).
3. Crie um banco chamado `inventario` e importe `db/inventario.sql` pelo phpMyAdmin ou por uma ferramenta equivalente.
4. Copie `includes/db_config.example.php` para `includes/db_config.local.php` e ajuste host, usuário, senha e nome do banco. O arquivo local é ignorado pelo Git.
5. No menu do WampServer, selecione uma versão do PHP com a extensão `mysqli` habilitada. O código também usa `mysqli_stmt::get_result()`, normalmente disponibilizado pela extensão `mysqlnd`.
6. Abra `http://localhost/inventario/login.php` no navegador e entre com uma conta ativa existente na tabela `users`.

O arquivo SQL é uma exportação de um banco existente e pode conter dados de usuários; não há credenciais padrão documentadas. Confira os registros da tabela `users` na sua cópia e providencie uma conta válida antes de disponibilizar a aplicação a outras pessoas. Não use dados de produção em ambientes de demonstração.

## PHP e validação

A exportação SQL registra o uso de PHP 8.1.32 na origem. Os 66 arquivos PHP passaram na verificação de sintaxe com PHP 8.5.12 no WampServer local. No CLI usado para a verificação, as extensões `mysqli`, `mysqlnd` e `session` estão habilitadas. A sintaxe foi verificada; isso não substitui testes funcionais com Apache e banco de dados.

Ao atualizar o PHP, confirme também que o Apache está usando a mesma versão selecionada no WampServer e teste login, listagens, inclusão/edição e os recursos do painel.

Para repetir a verificação de sintaxe no PowerShell, com `php.exe` disponível no `PATH`:

```powershell
Get-ChildItem -Recurse -Filter *.php |
    ForEach-Object { php -l $_.FullName }
```

## Onde começar ao dar manutenção

- Para entender a autenticação, comece por `includes/inicia_sessao.php` e `includes/valida_sessao.php`.
- Para conferir a conexão com o banco, veja `includes/conecta_db.php`.
- Para entender a tabela de equipamentos, veja `includes/cria_tabela.php` e o esquema em `db/inventario.sql`.
- Para acompanhar a inclusão e edição de equipamentos, veja `includes/inserir_pc.php` e `includes/editar_pc.php`.
- Para alterar os indicadores do painel, veja os arquivos correspondentes em `cards/` e os scripts em `javascript/`.

## Consultas SQL

Valores usados nas consultas devem ser enviados por prepared statements. Quando uma consulta precisar montar um identificador SQL (como nome de tabela), esse identificador não pode ser passado como parâmetro: valide-o contra a lista permitida definida em `includes/conecta_db.php`. O endpoint de autocomplete também escapa as entradas de busca após configurar a conexão com `utf8mb4`.

As credenciais são carregadas de `includes/db_config.local.php`, que não deve ser versionado. Use uma conta de banco com privilégios mínimos e troque as credenciais se elas já tiverem sido expostas ou se o repositório foi compartilhado antes desta alteração.

Os endpoints de exclusão e desativação exigem uma sessão válida. Alterações que atingem contas de usuário são restritas ao grupo administrador.

Antes de alterar o esquema, faça backup do banco e confira as chaves estrangeiras no arquivo SQL. Depois, valide a sintaxe PHP e teste o fluxo afetado no navegador com uma cópia dos dados.
