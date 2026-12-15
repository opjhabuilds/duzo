// Removes anything that looks like a secret from error messages before they are logged or shown.
export function redact(text) {
  return String(text)
    .replace(/(postgres(ql)?:\/\/)[^\s'"]+/gi, '$1[hidden]')
    .replace(/\b(sk|pk|rk|key|token|secret)[-_][A-Za-z0-9_\-]{8,}/gi, '[hidden]')
    .replace(/(password|passwd|pwd|secret|token|apikey|api_key)=([^&\s]+)/gi, '$1=[hidden]');
}
