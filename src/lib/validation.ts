export const MIN_AGE = 1;
export const MAX_AGE = 120;

/** Thai (฀-๿) or Latin letters, plus spaces, hyphens and apostrophes. */
const NAME_PATTERN = /^[A-Za-z฀-๿\s'-]+$/u;

export type ContactFormValues = {
  firstName: string;
  lastName: string;
  age: string;
};

/** Keys map to `contactForm.errors.*` in the message files. */
export type ContactFormErrors = Partial<
  Record<keyof ContactFormValues, string>
>;

export function validateContactForm(
  values: ContactFormValues,
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const firstName = values.firstName.trim();
  if (!firstName) {
    errors.firstName = "firstNameRequired";
  } else if (!NAME_PATTERN.test(firstName)) {
    errors.firstName = "nameInvalid";
  }

  const lastName = values.lastName.trim();
  if (!lastName) {
    errors.lastName = "lastNameRequired";
  } else if (!NAME_PATTERN.test(lastName)) {
    errors.lastName = "nameInvalid";
  }

  const age = values.age.trim();
  if (!age) {
    errors.age = "ageRequired";
  } else if (!/^\d+$/.test(age)) {
    errors.age = "ageInvalid";
  } else {
    const parsed = Number(age);
    if (parsed < MIN_AGE || parsed > MAX_AGE) {
      errors.age = "ageRange";
    }
  }

  return errors;
}

export function hasErrors(errors: ContactFormErrors) {
  return Object.keys(errors).length > 0;
}
