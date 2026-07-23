import {extractVoiceText, mergeVoiceTranscript} from '../src/components/Custom/voiceUtils';

describe('mergeVoiceTranscript', () => {
  it('keeps the full sentence when partial and final results arrive separately', () => {
    expect(mergeVoiceTranscript('', 'hello')).toBe('hello');
    expect(mergeVoiceTranscript('hello', 'hello how are you')).toBe('hello how are you');
    expect(mergeVoiceTranscript('hello how are you', 'how are you')).toBe('hello how are you');
  });

  it('appends a new speech segment when it is not a duplicate', () => {
    expect(mergeVoiceTranscript('hello', 'how are you')).toBe('hello how are you');
  });

  it('prefers the longest non-empty transcript from speech results', () => {
    expect(extractVoiceText(['hello add reminder'])).toBe('hello add reminder');
    expect(extractVoiceText('hello add reminder')).toBe('hello add reminder');
    expect(extractVoiceText(['', 'hello', 'hello add reminder'])).toBe('hello add reminder');
  });
});
