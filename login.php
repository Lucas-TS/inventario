<?php
session_start();

$error = null;
if (!empty($_SESSION['flash_error'])) {
    $error = $_SESSION['flash_error'];
    unset($_SESSION['flash_error']);
}

$username = $_COOKIE['remember_username'] ?? '';
$checked = $username ? 'checked' : '';

if (isset($_SESSION['username']) && isset($_SESSION['expires_by']))
{
   $expires_by = intval($_SESSION['expires_by']);
   if (time() < $expires_by)
   {
      $_SESSION['expires_by'] = time() + intval($_SESSION['expires_timeout']);
      header('Location: ./index.php');
      exit;
   }
   else
   {
      session_unset();
      session_destroy();
      header('Location: ./login.php?error=locked');  
      exit;
   }
}
?>
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Sistema de Inventário de Computadores</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script src="javascript/theme.js"></script>
<link href="css/inventario.css" rel="stylesheet">
<link href="css/login.css" rel="stylesheet">
<script src="javascript/jquery.min.js"></script>
<script src="javascript/jquery-ui.min.js"></script>
<script src="javascript/panel.min.js"></script>
<script src="javascript/wwb19.min.js"></script>
<script src="javascript/load.effect.js"></script>
</head>
<body>
      <header id="FlexContainer1" style="visibility:hidden;">
      <div id="wb_Heading" style="display:block;width:886px;z-index:0;">
         <h1 id="Heading">Sistema de Controle de Inventário</h1>
      </div>
   </header>
   <div id="content" style="visibility:hidden;">
      <div id="wb_Login1">
         <form name="loginform" method="post" accept-charset="UTF-8" action="includes/inicia_sessao.php" id="loginform">
            <input type="hidden" name="form_name" value="loginform">
            <table id="Login1">
               <tr>
                  <td colspan="2" class="row"><input class="input" name="username" type="text" autocomplete="username" id="username" value="<?php echo htmlspecialchars($username); ?>" placeholder="Usuário"></td>
               </tr>
               <tr>
                  <td colspan="2" class="row"><input class="input" name="password" type="password" autocomplete="current-password" id="password" value="" placeholder="Senha"></td>
               </tr>
               <?php if ($error): ?>
               <tr class="erro">
                  <td colspan="2" style="color:red;">
                      <?php
                        switch ($error):
                           case 'system':     echo 'Erro no sistema. Contate o administrador.'; break;
                           case 'credentials':echo 'Usuário ou senha incorretos.'; break;
                           case 'locked':     echo 'Muitas tentativas. Tente novamente mais tarde.'; break;
                        endswitch;
                     ?>
                  </td>
               </tr>
               <?php endif; ?>
                  <td class="row">
                     <div id="wb_FlipSwitch1">
                     <input title="Lembrar usuário" type="checkbox" role="switch" name="rememberme" id="FlipSwitch1" value="" <?php echo $checked; ?>>
                        <label id="FlipSwitch1-label" for="FlipSwitch1">
                           <span id="FlipSwitch1-inner"></span>
                           <span id="FlipSwitch1-switch"></span>
                        </label>
                        <span style="margin-left:5px;color:#747474;">Lembrar login</span>
                     </div>
                  </td>
                  <td style="text-align:right"><a id="esqueci" href="esqueci.php">Esqueci minha senha</a></td>
               </tr>
               <tr>
                  <td colspan="2" class="row">
                     <div class="flex-center">
                        <button id="enviar" title="Enviar" class="flex-center large-button" type="submit"><?php include './images/ok.svg'; ?></button>
                     </div>
                  </td>
               </tr>
            </table>
         </form>
      </div>
   </div>
   <footer id="FlexContainer2" style="visibility:hidden;">
      <div id="wb_Text1">
         <p>Desenvolvido por Lucas Trindade Silveira © 2026 - v1.0</p>
      </div>
      <button type="button" class="theme-toggle-login" data-theme-toggle aria-label="Ativar tema escuro" title="Ativar tema escuro">
         <svg class="icon-footer theme-icon-light" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36A7 7 0 0 1 13.36 3.1C12.92 3.04 12.46 3 12 3Zm-1 16a7 7 0 0 1-1.2-13.9A9 9 0 0 0 18.9 14.2 7 7 0 0 1 11 19Z"/>
         </svg>
         <svg class="icon-footer theme-icon-dark" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-5a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1Zm0 18a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1ZM4.22 4.22a1 1 0 0 1 1.42 0l1.41 1.41a1 1 0 0 1-1.42 1.42L4.22 5.64a1 1 0 0 1 0-1.42Zm12.73 12.73a1 1 0 0 1 1.42 0l1.41 1.41a1 1 0 0 1-1.42 1.42l-1.41-1.41a1 1 0 0 1 0-1.42ZM2 12a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1Zm16 0a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1ZM4.22 19.78a1 1 0 0 1 0-1.42l1.41-1.41a1 1 0 0 1 1.42 1.42l-1.41 1.41a1 1 0 0 1-1.42 0Zm12.73-12.73a1 1 0 0 1 0-1.42l1.41-1.41a1 1 0 0 1 1.42 1.42l-1.41 1.41a1 1 0 0 1-1.42 0Z"/>
         </svg>
      </button>
      <button type="button" class="color-scheme-toggle-login" data-color-picker aria-label="Escolher esquema de cores" title="Esquema de cores">
         <svg class="icon-footer" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 0 18h1.3a2.7 2.7 0 0 0 2.7-2.7c0-.7-.27-1.36-.76-1.86-.17-.18-.24-.4-.19-.61.06-.24.27-.4.52-.4H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Zm-5 10a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/>
         </svg>
      </button>
   </footer>
</body>
</html>