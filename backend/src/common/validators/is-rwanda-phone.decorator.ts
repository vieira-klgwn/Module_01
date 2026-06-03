import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isValidRwandaPhone, RWANDA_PHONE_MESSAGE } from './rwanda-phone.validator';

@ValidatorConstraint({ name: 'isRwandaPhone', async: false })
export class IsRwandaPhoneConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    if (value === undefined || value === null || value === '') return true;
    if (typeof value !== 'string') return false;
    return isValidRwandaPhone(value);
  }

  defaultMessage() {
    return RWANDA_PHONE_MESSAGE;
  }
}

/** Validates optional or required Rwanda phone numbers (+25078/79/72/73XXXXXXX) */
export function IsRwandaPhone(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsRwandaPhoneConstraint,
    });
  };
}
