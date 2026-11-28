import { describe, expect, it } from 'vitest';
import {
  isValidPin,
  isValidPhone,
  normalizePhone,
  normalizeTriggerPhrase,
  triggerPhraseWarning,
} from './validation';

describe('isValidPin', () => {
  it('aceita PINs de 4 a 6 dígitos', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('12345')).toBe(true);
    expect(isValidPin('123456')).toBe(true);
  });

  it('rejeita PINs fora do formato', () => {
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('1234567')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('')).toBe(false);
    expect(isValidPin(' 1234 ')).toBe(false);
  });
});

describe('isValidPhone', () => {
  it('aceita formato E.164', () => {
    expect(isValidPhone('+5511999998888')).toBe(true);
    expect(isValidPhone('+14155552671')).toBe(true);
  });

  it('rejeita formatos inválidos', () => {
    expect(isValidPhone('11999998888')).toBe(false);
    expect(isValidPhone('+55 11 99999-8888')).toBe(false);
    expect(isValidPhone('+123')).toBe(false);
  });
});

describe('normalizePhone', () => {
  it('converte número BR sem código do país para E.164', () => {
    expect(normalizePhone('(11) 99999-8888')).toBe('+5511999998888');
    expect(normalizePhone('11999998888')).toBe('+5511999998888');
  });

  it('mantém números que já têm +', () => {
    expect(normalizePhone('+55 11 99999-8888')).toBe('+5511999998888');
    expect(normalizePhone('+1 415 555 2671')).toBe('+14155552671');
  });
});

describe('normalizeTriggerPhrase', () => {
  it('remove acentos e converte para minúsculas', () => {
    expect(normalizeTriggerPhrase('Esqueci a Chave do Carro')).toBe(
      'esqueci a chave do carro',
    );
    expect(normalizeTriggerPhrase('Àçúcar Õê')).toBe('acucar oe');
  });

  it('colapsa espaços e remove pontuação', () => {
    expect(normalizeTriggerPhrase('  esqueci   o  pão! ')).toBe('esqueci o pao');
    expect(normalizeTriggerPhrase('Socorro... agora?')).toBe('socorro agora');
  });
});

describe('triggerPhraseWarning', () => {
  it('avisa frases vazias', () => {
    expect(triggerPhraseWarning('')).toBeTruthy();
  });

  it('avisa frases muito curtas/comuns', () => {
    expect(triggerPhraseWarning('oi')).toBeTruthy();
    expect(triggerPhraseWarning('sim')).toBeTruthy();
  });

  it('aceita frases adequadas', () => {
    expect(triggerPhraseWarning('esqueci a chave do carro')).toBeNull();
  });
});
