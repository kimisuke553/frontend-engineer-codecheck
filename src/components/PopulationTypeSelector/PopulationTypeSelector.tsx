import {
  POPULATION_TYPES,
  type PopulationType,
} from '../../constants/populationTypes'
import styles from './PopulationTypeSelector.module.css'

type Props = {
  value: PopulationType
  onChange: (value: PopulationType) => void
}

/** 人口の種類を切り替えるラジオボタン（見た目はセグメントコントロール） */
export function PopulationTypeSelector({ value, onChange }: Props) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className="visually-hidden">表示する人口</legend>
      <div className={styles.options}>
        {POPULATION_TYPES.map((type) => (
          <label key={type} className={styles.option}>
            <input
              type="radio"
              name="population-type"
              className={styles.radio}
              value={type}
              checked={value === type}
              onChange={() => onChange(type)}
            />
            <span className={styles.labelText}>{type}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
