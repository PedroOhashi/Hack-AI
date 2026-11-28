import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import {
  CODED_ANSWER_MAX_LEN,
  CONSENT_TYPE_LABELS,
  ConsentType,
  EmergencyContact,
  isValidPin,
  normalizeTriggerPhrase,
  Persona,
  PERSONA_RELATION_LABELS,
  PersonaRelation,
  PERSONA_SPEECH_STYLE_MAX_LEN,
  SettingsSummary,
  TRIGGER_PHRASE_MAX,
  triggerPhraseWarning,
  VOICE_GENDER_LABELS,
  VoiceGender,
} from '@hackai/shared';
import { api } from '../lib/api';
import { useApiData } from '../lib/use-api-data';
import {
  Button,
  Card,
  ChipRow,
  ErrorText,
  Field,
  Hint,
  Label,
  ListItem,
  OptionChip,
  SmallButton,
} from './ui';

function err(e: unknown): string {
  return e instanceof Error ? e.message : 'Erro inesperado.';
}

// ============================================================
// Consentimentos
// ============================================================

const CONSENT_DESCRIPTIONS: Record<ConsentType, string> = {
  [ConsentType.BACKGROUND_LOCATION]:
    'Permite perceber desvios de rota e enviar sua localização em um alerta, mesmo com o app fechado.',
  [ConsentType.NOTIFICATIONS]:
    'Usadas nas verificações de segurança discretas (parecem notificações comuns).',
  [ConsentType.MICROPHONE]:
    'Necessário para os recursos de voz (ligações simuladas e comandos falados).',
  [ConsentType.EVIDENCE_RECORDING]:
    'Opcional. Se autorizado, o app pode gravar áudio como evidência durante um alerta.',
};

export function ConsentsEditor({
  initial,
  onSaved,
}: {
  initial?: ConsentType[];
  onSaved?: () => void;
}) {
  const [granted, setGranted] = useState<Set<ConsentType>>(new Set(initial ?? []));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggle = (type: ConsentType) => {
    setGranted((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  const save = async () => {
    setLoading(true);
    setError('');
    try {
      await api('/consents', {
        method: 'PUT',
        body: {
          consents: Object.values(ConsentType).map((type) => ({
            type,
            granted: granted.has(type),
          })),
        },
      });
      onSaved?.();
    } catch (e) {
      setError(err(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      {Object.values(ConsentType).map((type) => (
        <Card key={type}>
          <Text style={{ fontSize: 15, fontWeight: '600' }}>
            {CONSENT_TYPE_LABELS[type]}
          </Text>
          <Hint>{CONSENT_DESCRIPTIONS[type]}</Hint>
          <ChipRow>
            <OptionChip
              label="Permitir"
              selected={granted.has(type)}
              onPress={toggle.bind(null, type)}
            />
            <OptionChip
              label="Não permitir"
              selected={!granted.has(type)}
              onPress={toggle.bind(null, type)}
            />
          </ChipRow>
        </Card>
      ))}
      <ErrorText>{error}</ErrorText>
      <Button onPress={save} loading={loading}>
        Salvar consentimentos
      </Button>
    </View>
  );
}

// ============================================================
// PINs
// ============================================================

export function PinsEditor({ onSaved }: { onSaved?: () => void }) {
  const [pinNormal, setPinNormal] = useState('');
  const [pinNormal2, setPinNormal2] = useState('');
  const [pinCoacao, setPinCoacao] = useState('');
  const [pinCoacao2, setPinCoacao2] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setError('');
    if (!isValidPin(pinNormal)) {
      setError('O PIN normal deve ter de 4 a 6 dígitos.');
      return;
    }
    if (pinNormal !== pinNormal2) {
      setError('Os campos do PIN normal não coincidem.');
      return;
    }
    if (!isValidPin(pinCoacao)) {
      setError('O PIN de coação deve ter de 4 a 6 dígitos.');
      return;
    }
    if (pinCoacao !== pinCoacao2) {
      setError('Os campos do PIN de coação não coincidem.');
      return;
    }
    if (pinNormal === pinCoacao) {
      setError('O PIN de coação deve ser diferente do PIN normal.');
      return;
    }
    setLoading(true);
    try {
      await api('/pins', { method: 'PUT', body: { pinNormal, pinCoacao } });
      onSaved?.();
    } catch (e) {
      setError(err(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <Label>PIN normal</Label>
      <Field
        value={pinNormal}
        onChangeText={setPinNormal}
        placeholder="4 a 6 dígitos"
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <Field
        value={pinNormal2}
        onChangeText={setPinNormal2}
        placeholder="Digite o PIN normal de novo"
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <Label>PIN de coação</Label>
      <Field
        value={pinCoacao}
        onChangeText={setPinCoacao}
        placeholder="4 a 6 dígitos, diferente do normal"
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <Field
        value={pinCoacao2}
        onChangeText={setPinCoacao2}
        placeholder="Digite o PIN de coação de novo"
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <ErrorText>{error}</ErrorText>
      <Button onPress={save} loading={loading}>
        Salvar PINs
      </Button>
    </View>
  );
}

// ============================================================
// Personas
// ============================================================

const EMPTY_PERSONA = {
  displayName: '',
  relation: PersonaRelation.AMIGA,
  speechStyle: '',
  voiceGender: VoiceGender.FEMININO,
  photoUrl: '',
};

export function PersonasEditor({
  personas,
  onChanged,
}: {
  personas: Persona[];
  onChanged: () => void;
}) {
  const [form, setForm] = useState(EMPTY_PERSONA);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const startEdit = (p: Persona) => {
    setEditingId(p.id);
    setForm({
      displayName: p.displayName,
      relation: p.relation,
      speechStyle: p.speechStyle,
      voiceGender: p.voiceGender,
      photoUrl: p.photoUrl ?? '',
    });
    setShowForm(true);
  };

  const save = async () => {
    setError('');
    if (!form.displayName.trim()) {
      setError('Informe o nome exibido.');
      return;
    }
    if (!form.speechStyle.trim()) {
      setError('Descreva o jeito de falar.');
      return;
    }
    setLoading(true);
    try {
      const body = {
        displayName: form.displayName.trim(),
        relation: form.relation,
        speechStyle: form.speechStyle.trim(),
        voiceGender: form.voiceGender,
        photoUrl: form.photoUrl.trim() || null,
      };
      if (editingId) {
        await api(`/personas/${editingId}`, { method: 'PATCH', body });
      } else {
        await api('/personas', { method: 'POST', body });
      }
      setForm(EMPTY_PERSONA);
      setEditingId(null);
      setShowForm(false);
      onChanged();
    } catch (e) {
      setError(err(e));
    } finally {
      setLoading(false);
    }
  };

  const remove = (id: string) => {
    Alert.alert('Remover persona', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await api(`/personas/${id}`, { method: 'DELETE' });
            onChanged();
          } catch (e) {
            setError(err(e));
          }
        },
      },
    ]);
  };

  const setMain = async (id: string) => {
    try {
      await api(`/personas/${id}/main-contact`, { method: 'POST' });
      onChanged();
    } catch (e) {
      setError(err(e));
    }
  };

  return (
    <View style={{ gap: 10 }}>
      {personas.map((p) => (
        <ListItem
          key={p.id}
          title={`${p.displayName}${p.isMainContact ? ' ★' : ''}`}
          subtitle={`${PERSONA_RELATION_LABELS[p.relation]} · ${VOICE_GENDER_LABELS[p.voiceGender]}`}
          right={
            <View style={{ flexDirection: 'row' }}>
              {!p.isMainContact && (
                <SmallButton label="Principal" onPress={() => setMain(p.id)} />
              )}
              <SmallButton label="Editar" onPress={() => startEdit(p)} />
              <SmallButton label="Remover" danger onPress={() => remove(p.id)} />
            </View>
          }
        />
      ))}

      {showForm ? (
        <Card>
          <Label>Nome exibido</Label>
          <Field
            value={form.displayName}
            onChangeText={(v) => setForm((f) => ({ ...f, displayName: v }))}
            placeholder='Ex.: "Mãe", "Ju"'
            maxLength={60}
          />
          <Label>Relação</Label>
          <ChipRow>
            {Object.values(PersonaRelation).map((r) => (
              <OptionChip
                key={r}
                label={PERSONA_RELATION_LABELS[r]}
                selected={form.relation === r}
                onPress={() => setForm((f) => ({ ...f, relation: r }))}
              />
            ))}
          </ChipRow>
          <Label>Jeito de falar</Label>
          <Field
            value={form.speechStyle}
            onChangeText={(v) => setForm((f) => ({ ...f, speechStyle: v }))}
            placeholder="Ex.: fala com gírias, chama de 'filha'"
            maxLength={PERSONA_SPEECH_STYLE_MAX_LEN}
            multiline
          />
          <Label>Gênero da voz</Label>
          <ChipRow>
            {Object.values(VoiceGender).map((g) => (
              <OptionChip
                key={g}
                label={VOICE_GENDER_LABELS[g]}
                selected={form.voiceGender === g}
                onPress={() => setForm((f) => ({ ...f, voiceGender: g }))}
              />
            ))}
          </ChipRow>
          <Label>Foto (opcional — URL)</Label>
          <Field
            value={form.photoUrl}
            onChangeText={(v) => setForm((f) => ({ ...f, photoUrl: v }))}
            placeholder="https://…"
            autoCapitalize="none"
          />
          <Button onPress={save} loading={loading}>
            {editingId ? 'Salvar persona' : 'Adicionar persona'}
          </Button>
          <Button
            variant="secondary"
            onPress={() => {
              setShowForm(false);
              setEditingId(null);
              setForm(EMPTY_PERSONA);
            }}
          >
            Cancelar
          </Button>
        </Card>
      ) : (
        <Button
          variant="secondary"
          onPress={() => {
            setEditingId(null);
            setForm(EMPTY_PERSONA);
            setShowForm(true);
          }}
        >
          + Adicionar persona
        </Button>
      )}
      <ErrorText>{error}</ErrorText>
    </View>
  );
}

// ============================================================
// Palavras-gatilho
// ============================================================

export function TriggerPhrasesEditor({
  phrases,
  onChanged,
}: {
  phrases: { id: string; phrase: string }[];
  onChanged: () => void;
}) {
  const [phrase, setPhrase] = useState('');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  const add = async () => {
    setError('');
    setWarning('');
    const normalized = normalizeTriggerPhrase(phrase);
    const w = triggerPhraseWarning(normalized);
    if (w && !normalized) {
      setError(w);
      return;
    }
    try {
      await api('/trigger-phrases', { method: 'POST', body: { phrase } });
      setPhrase('');
      onChanged();
      if (w) setWarning(`Salva, mas atenção: ${w}`);
    } catch (e) {
      setError(err(e));
    }
  };

  const remove = async (id: string) => {
    try {
      await api(`/trigger-phrases/${id}`, { method: 'DELETE' });
      onChanged();
    } catch (e) {
      setError(err(e));
    }
  };

  return (
    <View style={{ gap: 10 }}>
      {phrases.map((p) => (
        <ListItem
          key={p.id}
          title={p.phrase}
          right={<SmallButton label="Remover" danger onPress={() => remove(p.id)} />}
        />
      ))}
      <Field
        value={phrase}
        onChangeText={setPhrase}
        placeholder='Ex.: "esqueci a chave do carro"'
        maxLength={120}
      />
      <Hint>
        Escolha frases que você consegue falar naturalmente, mas que não diz no dia a dia.
        Frases muito comuns geram alarme falso.
      </Hint>
      <ErrorText>{error}</ErrorText>
      {warning ? <Hint>{warning}</Hint> : null}
      <Button
        variant="secondary"
        onPress={add}
        disabled={!phrase.trim() || phrases.length >= TRIGGER_PHRASE_MAX}
      >
        + Adicionar frase ({phrases.length}/{TRIGGER_PHRASE_MAX})
      </Button>
    </View>
  );
}

// ============================================================
// Códigos sim/não
// ============================================================

export function CodedAnswersEditor({
  initial,
  onSaved,
}: {
  initial: { phraseImOk: string | null; phraseNeedHelp: string | null } | null;
  onSaved?: () => void;
}) {
  const [phraseImOk, setPhraseImOk] = useState(initial?.phraseImOk ?? '');
  const [phraseNeedHelp, setPhraseNeedHelp] = useState(initial?.phraseNeedHelp ?? '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    setError('');
    try {
      await api('/coded-answers', {
        method: 'PUT',
        body: {
          phraseImOk: phraseImOk.trim() || null,
          phraseNeedHelp: phraseNeedHelp.trim() || null,
        },
      });
      onSaved?.();
    } catch (e) {
      setError(err(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <Label>{'Frase que significa "estou bem"'}</Label>
      <Field
        value={phraseImOk}
        onChangeText={setPhraseImOk}
        placeholder='Ex.: "comprei pão"'
        maxLength={CODED_ANSWER_MAX_LEN}
      />
      <Label>{'Frase que significa "preciso de ajuda"'}</Label>
      <Field
        value={phraseNeedHelp}
        onChangeText={setPhraseNeedHelp}
        placeholder='Ex.: "esqueci o pão"'
        maxLength={CODED_ANSWER_MAX_LEN}
      />
      <ErrorText>{error}</ErrorText>
      <Button onPress={save} loading={loading}>
        Salvar códigos
      </Button>
    </View>
  );
}

// ============================================================
// Contatos de emergência
// ============================================================

export function EmergencyContactsEditor({
  contacts,
  onChanged,
}: {
  contacts: EmergencyContact[];
  onChanged: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const save = async () => {
    setError('');
    if (!name.trim() || !phone.trim()) {
      setError('Informe nome e telefone.');
      return;
    }
    try {
      const body = { name: name.trim(), phone: phone.trim() };
      if (editingId) {
        await api(`/emergency-contacts/${editingId}`, {
          method: 'PATCH',
          body,
        });
      } else {
        await api('/emergency-contacts', { method: 'POST', body });
      }
      setName('');
      setPhone('');
      setEditingId(null);
      onChanged();
    } catch (e) {
      setError(err(e));
    }
  };

  const remove = async (id: string) => {
    try {
      await api(`/emergency-contacts/${id}`, { method: 'DELETE' });
      onChanged();
    } catch (e) {
      setError(err(e));
    }
  };

  return (
    <View style={{ gap: 10 }}>
      {contacts.map((c) => (
        <ListItem
          key={c.id}
          title={c.name}
          subtitle={c.phone}
          right={
            <View style={{ flexDirection: 'row' }}>
              <SmallButton
                label="Editar"
                onPress={() => {
                  setEditingId(c.id);
                  setName(c.name);
                  setPhone(c.phone);
                }}
              />
              <SmallButton label="Remover" danger onPress={() => remove(c.id)} />
            </View>
          }
        />
      ))}
      <Field
        value={name}
        onChangeText={setName}
        placeholder="Nome do contato"
        maxLength={120}
      />
      <Field
        value={phone}
        onChangeText={setPhone}
        placeholder="Telefone — ex.: +5511999998888"
        keyboardType="phone-pad"
        maxLength={30}
      />
      <ErrorText>{error}</ErrorText>
      <Button variant="secondary" onPress={save}>
        {editingId ? 'Salvar contato' : '+ Adicionar contato'}
      </Button>
    </View>
  );
}

// ============================================================
// Hook utilitário: carrega o resumo de configurações
// ============================================================

export function useSummary() {
  const { data, error, loading, reload } = useApiData(() =>
    api<SettingsSummary>('/settings/summary'),
  );
  return { summary: data, error, loading, reload };
}
