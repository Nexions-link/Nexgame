const base=location.pathname.endsWith('/portal/account.html')?'../':'./';
location.replace(new URL(base+'solo-start.html',location.href));
