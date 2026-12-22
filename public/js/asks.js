// Plain script in Shop's head, before the first paint: somebody who comes for the form does not see the shelves first (shop.css; shop.js takes the class off).
if (/[?&](?:hold|want)=/.test(location.search)) document.documentElement.classList.add('asks');
