const normalizeTranscript = value => {
  if (typeof value !== 'string') {
    return '';
  }

  return value.replace(/\s+/g, ' ').trim();
};

export const extractVoiceText = value => {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    const options = value.filter(item => typeof item === 'string' && item.trim());
    if (!options.length) {
      return '';
    }

    return options.reduce((best, current) => {
      const bestText = normalizeTranscript(best);
      const currentText = normalizeTranscript(current);

      if (!bestText) {
        return currentText;
      }

      if (currentText.length > bestText.length) {
        return currentText;
      }

      return bestText;
    }, '');
  }

  if (value && typeof value === 'object' && typeof value.text === 'string') {
    return value.text;
  }

  return '';
};

export const mergeVoiceTranscript = (previousText = '', nextText = '') => {
  const previous = normalizeTranscript(previousText);
  const next = normalizeTranscript(nextText);

  if (!previous) {
    return next;
  }

  if (!next || previous === next) {
    return previous;
  }

  const previousLower = previous.toLowerCase();
  const nextLower = next.toLowerCase();

  if (nextLower.startsWith(previousLower)) {
    return next;
  }

  if (previousLower.startsWith(nextLower)) {
    return previous;
  }

  if (previousLower.endsWith(nextLower)) {
    return previous;
  }

  if (nextLower.endsWith(previousLower)) {
    return next;
  }

  return `${previous} ${next}`;
};
