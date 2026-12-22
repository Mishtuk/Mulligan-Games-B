// What the Worker's answer to a form says: it sends the form back to its page with ?sent=<form>, ?sent=waitlist or ?<form>=error. For api.js and the preview's stand-in.
export const outcome = (form, address) => { const sent = new URL(address).searchParams.get('sent'); return { ok: sent === form || sent === 'waitlist', data: { waitlist: sent === 'waitlist' } }; };
