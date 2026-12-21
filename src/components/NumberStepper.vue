<template>
  <div class="number-stepper" @wheel.prevent="handleWheel">
    <button type="button" class="stepper-btn" tabindex="-1" aria-label="Increase" @click.prevent="increment"><Icon icon="mdi:chevron-up" /></button>
    <input
      class="stepper-value"
      type="number"
      :aria-label="ariaLabel"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue === null || modelValue === undefined ? defaultVal : modelValue"
      @input="onInput"
      @blur="onBlur"
    />
    <button type="button" class="stepper-btn" tabindex="-1" aria-label="Decrease" @click.prevent="decrement"><Icon icon="mdi:chevron-down" /></button>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'
import { clamp, roundToStep } from './formControls/numbers.js'

const props = defineProps({
  modelValue: { type: Number },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  // Shown and stepped from while modelValue is unset, and emitted when the field is emptied.
  // Without one, an emptied field goes back to its value.
  defaultVal: { type: Number, default: undefined },
  step: { type: Number, default: 1 },
  // The name of the field for screen readers
  ariaLabel: { type: String, default: undefined }
})

const emit = defineEmits(['update:modelValue'])

const currentVal = () => {
  if (props.modelValue !== null && props.modelValue !== undefined) return props.modelValue
  return props.defaultVal ?? props.min
}

// Rounded to the decimals of the step, so 0.1 + 0.2 gives 0.3 and not 0.30000000000000004
const stepBy = (direction) => {
  const next = roundToStep(currentVal() + direction * props.step, props.step)
  emit('update:modelValue', clamp(next, props.min, props.max))
}

const increment = () => stepBy(1)
const decrement = () => stepBy(-1)

const handleWheel = (e) => {
  if (e.deltaY < 0) increment()
  else if (e.deltaY > 0) decrement()
}

const onInput = (e) => {
  let val = parseFloat(e.target.value)
  // Out-of-range values (e.g. a 0 typed on the way to 0.5) wait for the blur, which clamps them.
  if (!isNaN(val) && val >= props.min && val <= props.max) {
    emit('update:modelValue', val)
  }
}

const onBlur = (e) => {
  let val = parseFloat(e.target.value)
  if (isNaN(val)) {
    if (props.defaultVal !== undefined) {
      if (props.modelValue !== props.defaultVal) emit('update:modelValue', props.defaultVal)
      e.target.value = props.defaultVal
    } else {
      e.target.value = currentVal()
    }
    return
  }
  val = clamp(val, props.min, props.max)
  // Leaving the field without a change is no change
  if (val !== props.modelValue) emit('update:modelValue', val)
  e.target.value = val
}

</script>

<style scoped>
.number-stepper {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(0,0,0,0.15);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  width: 42px;
  overflow: hidden;
}

.stepper-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 2px 0;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 20px;
  transition: all 0.1s;
}

.stepper-btn:hover {
  background: rgba(255,255,255,0.1);
  color: var(--text-main);
}

.stepper-btn:active {
  background: rgba(255,255,255,0.2);
}

.stepper-value {
  font-size: 0.9rem;
  font-weight: 600;
  padding: 4px 0;
  color: var(--text-main);
  text-align: center;
  width: 100%;
  background: transparent;
  border: none;
  font-family: inherit;
  -moz-appearance: textfield;
}
.stepper-value:focus { outline: none; }
.stepper-value::-webkit-inner-spin-button, 
.stepper-value::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
