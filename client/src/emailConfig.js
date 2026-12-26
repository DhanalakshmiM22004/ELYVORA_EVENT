// EmailJS keys for the Contact form. Paste your three values between the quotes (https://dashboard.emailjs.com).
export const EMAILJS = {
  serviceId: 'service_gqn5h9s',    // Email Services  ->  Service ID      (looks like service_xxxxxxx)
  templateId: 'template_ccu39fe',   
  publicKey: '007pE28MVN0zcvWGY',    // Account         ->  Public Key
};
/* In the EmailJS template set:
   To Email : elyvoraevent@gmail.com
   Reply To : {{reply_to}}
   Subject  : Contact form: {{subject}}
   Content  : From {{from_name}} ({{reply_to}})   {{message}}   */

export const emailjsReady = () => Object.values(EMAILJS).every(v => v.trim());
export async function sendWithEmailJS(params) {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_id: EMAILJS.serviceId.trim(), template_id: EMAILJS.templateId.trim(), user_id: EMAILJS.publicKey.trim(), template_params: params }) });
  if (!res.ok) throw new Error(await res.text());
}
