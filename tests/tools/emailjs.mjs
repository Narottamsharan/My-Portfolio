// Stands in for @emailjs/browser in the unit tests. It writes down what would be sent, and sends nothing.
export default {
  send: async (service, template, fields, options) => {
    globalThis.outbox.push({ service, template, fields, options });
    if (globalThis.outbox.fail?.(template)) throw new Error('refused');
    return { status: 200, text: 'OK' };
  },
};
