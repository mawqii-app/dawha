setTimeout(function(){
  var keys = Object.keys(window.UI.VIEWS).join(',');
  var act = Object.keys(window.UI.ACTIONS).join(',');
  document.title = 'HASH=' + location.hash + ' | VIEWS=' + keys + ' | ROUTE-DOM=' + (document.querySelector('.section-head h2')||{}).textContent;
  var pre=document.createElement('pre'); pre.id='dbg';
  pre.textContent = 'HASH='+location.hash+'\nVIEWS='+keys+'\nACTIONS='+act;
  document.body.appendChild(pre);
}, 2500);
