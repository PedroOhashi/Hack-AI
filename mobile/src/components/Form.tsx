import { ReactNode, useRef, useState } from 'react'
import { Modal, PanResponder, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { Check, ChevronDown } from 'lucide-react-native'

export function Toggle({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo?: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: ligado }}
      accessibilityLabel={rotulo}
      onPress={() => onChange(!ligado)}
      className={`w-11 h-6 rounded-full justify-center shrink-0 ${ligado ? 'bg-primary' : 'bg-surface-muted'}`}
    >
      <View
        className="w-5 h-5 rounded-full bg-white"
        style={{
          marginLeft: ligado ? 22 : 2,
          shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 2,
        }}
      />
    </Pressable>
  )
}

interface InputProps {
  rotulo?: string
  erro?: string
  value?: string
  onChangeText?: (t: string) => void
  placeholder?: string
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address'
  secureTextEntry?: boolean
  className?: string
  inputMode?: 'text' | 'tel' | 'email' | 'numeric'
  onSubmitEditing?: () => void
  onKeyPress?: (e: { nativeEvent: { key: string } }) => void
}

export function Input({ rotulo, erro, className = '', inputMode, keyboardType, onSubmitEditing, ...rest }: InputProps) {
  const kb = keyboardType ?? (inputMode === 'tel' ? 'phone-pad' : inputMode === 'email' ? 'email-address' : inputMode === 'numeric' ? 'numeric' : 'default')
  return (
    <View className={className}>
      {rotulo && <Text className="text-sm font-medium text-text mb-1.5">{rotulo}</Text>}
      <TextInput
        className={`w-full px-4 rounded-xl border bg-surface text-text ${erro ? 'border-danger' : 'border-surface-muted'}`}
        style={{ minHeight: 44, fontSize: 16 }}
        placeholderTextColor="#7A808599"
        keyboardType={kb}
        returnKeyType="done"
        onSubmitEditing={onSubmitEditing}
        {...rest}
      />
      {erro && <Text className="text-xs text-danger mt-1">{erro}</Text>}
    </View>
  )
}

export function TextArea({ rotulo, className = '', ...rest }: InputProps) {
  return (
    <View className={className}>
      {rotulo && <Text className="text-sm font-medium text-text mb-1.5">{rotulo}</Text>}
      <TextInput
        className="w-full px-4 py-3 rounded-xl border border-surface-muted bg-surface text-text"
        style={{ minHeight: 88, fontSize: 16, textAlignVertical: 'top' }}
        placeholderTextColor="#7A808599"
        multiline
        {...rest}
      />
    </View>
  )
}

export interface OpcaoSelect { valor: string | number; rotulo: string }

export function Select({
  rotulo,
  value,
  onChange,
  opcoes,
  className = '',
}: {
  rotulo?: string
  value: string | number
  onChange: (v: string) => void
  opcoes: OpcaoSelect[]
  className?: string
}) {
  const [aberto, setAberto] = useState(false)
  const atual = opcoes.find((o) => String(o.valor) === String(value))
  return (
    <View className={className}>
      {rotulo && <Text className="text-sm font-medium text-text mb-1.5">{rotulo}</Text>}
      <Pressable
        onPress={() => setAberto(true)}
        accessibilityRole="button"
        className="w-full min-h-[44px] px-4 rounded-xl border border-surface-muted bg-surface flex-row items-center justify-between"
      >
        <Text className="text-base text-text">{atual?.rotulo ?? 'Selecionar'}</Text>
        <ChevronDown size={18} color="#7A8085" />
      </Pressable>
      <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => setAberto(false)}>
        <Pressable className="flex-1 bg-black/40 justify-center px-8" onPress={() => setAberto(false)}>
          <View className="bg-surface rounded-2xl max-h-[60%] overflow-hidden">
            <ScrollView>
              {opcoes.map((o) => (
                <Pressable
                  key={String(o.valor)}
                  onPress={() => { onChange(String(o.valor)); setAberto(false) }}
                  className={`px-5 py-3.5 flex-row items-center justify-between ${String(o.valor) === String(value) ? 'bg-primary-soft' : ''}`}
                >
                  <Text className={`text-base ${String(o.valor) === String(value) ? 'text-primary-dark font-medium' : 'text-text'}`}>{o.rotulo}</Text>
                  {String(o.valor) === String(value) && <Check size={16} color="#2C6F6D" />}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  )
}

export function Slider({
  valor,
  onChange,
  min = 0,
  max = 100,
  passo = 1,
  rotulo,
}: {
  valor: number
  onChange: (v: number) => void
  min?: number
  max?: number
  passo?: number
  rotulo?: string
}) {
  const [largura, setLargura] = useState(0)
  const larguraRef = useRef(0)
  larguraRef.current = largura
  const valRef = useRef({ valor, min, max, passo })
  valRef.current = { valor, min, max, passo }

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => aplicar(e.nativeEvent.locationX),
      onPanResponderMove: (e) => aplicar(e.nativeEvent.locationX),
    })
  ).current

  const aplicar = (x: number) => {
    const { min: mn, max: mx, passo: st } = valRef.current
    if (!larguraRef.current) return
    const bruto = mn + (Math.max(0, Math.min(x, larguraRef.current)) / larguraRef.current) * (mx - mn)
    onChange(Math.round(bruto / st) * st)
  }

  const pct = max === min ? 0 : ((valor - min) / (max - min)) * 100

  return (
    <View>
      {rotulo && <Text className="text-sm font-medium text-text mb-1.5">{rotulo}</Text>}
      <View
        className="h-6 justify-center"
        onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
        {...responder.panHandlers}
      >
        <View className="h-1.5 rounded-full bg-surface-muted">
          <View className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
        </View>
        <View
          className="absolute w-5 h-5 rounded-full bg-primary"
          style={{ left: `${pct}%`, marginLeft: -10, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 2, elevation: 3 }}
        />
      </View>
    </View>
  )
}

export function Checkbox({ marcado, onChange, children }: { marcado: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <Pressable onPress={() => onChange(!marcado)} className="flex-row items-start gap-3 min-h-[44px]" accessibilityRole="checkbox" accessibilityState={{ checked: marcado }}>
      <View className={`mt-0.5 w-5 h-5 rounded border-2 items-center justify-center shrink-0 ${marcado ? 'bg-primary border-primary' : 'border-surface-muted bg-surface'}`}>
        {marcado && <Check size={13} color="#fff" strokeWidth={3} />}
      </View>
      <Text className="text-sm text-text flex-1">{children}</Text>
    </Pressable>
  )
}
