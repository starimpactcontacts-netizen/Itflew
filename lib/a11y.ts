// Shared by the Accessibility panel (client) and the layout's pre-paint script (server).
export const A11Y_KEY = "itflew-a11y";
export const A11Y_BOOT = `try{var p=JSON.parse(localStorage.getItem("${A11Y_KEY}")||"{}"),d=document.documentElement.dataset;d.theme=p.theme==="dark"?"dark":"light";if(p.text)d.text="lg";if(p.motion)d.motion="reduce";if(p.links)d.links="underline"}catch(e){}`;
