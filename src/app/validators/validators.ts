import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function optionalPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null; // Campo vacío es válido (si es opcional)

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    const hasMinLength = value.length >= 8;

    const isValid = hasUpperCase && hasLowerCase && hasSpecialChar && hasMinLength;

    return isValid ? null : { passwordInvalid: true };
  };
}
