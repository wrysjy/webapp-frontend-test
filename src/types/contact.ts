export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
};

export type ContactListResponse = {
  items: Contact[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ApiError = {
  message: string;
  /** i18n key under contactForm.errors, so the client can translate it. */
  code?: string;
};
