"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/Modal";
import { Link } from "@/i18n/navigation";
import { DEFAULT_PAGE_SIZE, MIN_SEARCH_LENGTH } from "@/lib/contacts";
import type { Contact, ContactListResponse } from "@/types/contact";

const SEARCH_DEBOUNCE_MS = 300;

export function ContactList() {
  const t = useTranslations("contactList");
  const tCommon = useTranslations("common");

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ContactListResponse | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null);
  // Bumped after a delete to force a refetch of the same page.
  const [refreshToken, setRefreshToken] = useState(0);

  const requestKey = `${page}|${activeSearch}|${refreshToken}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  // Derived rather than a separate flag, so it can't drift out of sync.
  const isLoading = loadedKey !== requestKey;

  // Below the minimum length the query is dropped, which shows the
  // untouched list again — same rule the API enforces.
  useEffect(() => {
    const term = searchInput.trim();
    const next = term.length >= MIN_SEARCH_LENGTH ? term : "";

    const timer = setTimeout(() => {
      setActiveSearch((current) => {
        if (current === next) return current;
        setPage(1);
        return next;
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(DEFAULT_PAGE_SIZE),
      });
      if (activeSearch) params.set("search", activeSearch);

      try {
        const response = await fetch(`/api/contacts?${params}`, {
          signal: controller.signal,
        });
        const json: ContactListResponse = await response.json();
        setData(json);
        setLoadedKey(requestKey);
        // The API clamps the page to the last available one; follow it so the
        // controls stay in sync after deleting the last row of a page.
        if (json.page !== page) setPage(json.page);
      } catch {
        // An aborted request just means newer params superseded this one.
      }
    }

    void run();
    return () => controller.abort();
  }, [page, activeSearch, requestKey]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    await fetch(`/api/contacts/${pendingDelete.id}`, { method: "DELETE" });
    setPendingDelete(null);
    setRefreshToken((token) => token + 1);
  }

  function clearSearch() {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const from = total === 0 ? 0 : (page - 1) * DEFAULT_PAGE_SIZE + 1;
  const to = Math.min(page * DEFAULT_PAGE_SIZE, total);

  return (
    <section className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("total", { total })}</p>
        </div>
        <Link
          href="/contact/create"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          {t("createNew")}
        </Link>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full rounded-lg border border-border bg-surface px-4 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <button
          type="button"
          onClick={clearSearch}
          disabled={!searchInput}
          className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("clear")}
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">{t("searchHint")}</p>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
        {isLoading && !data ? (
          <p className="p-8 text-center text-sm text-muted">
            {tCommon("loading")}
          </p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">{t("empty")}</p>
        ) : (
          <>
            {/* Table on desktop, stacked cards on mobile. */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-border bg-brand-soft/40 text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t("name")}</th>
                  <th className="px-4 py-3 font-semibold">{t("age")}</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    {t("actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((contact) => (
                  <tr key={contact.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium">
                      {contact.firstName} {contact.lastName}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {contact.age} {t("yearsOld")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setPendingDelete(contact)}
                        className="rounded-md px-3 py-1 text-xs font-semibold text-danger transition hover:bg-danger-soft"
                      >
                        {t("delete")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-border md:hidden">
              {items.map((contact) => (
                <li
                  key={contact.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {contact.firstName} {contact.lastName}
                    </p>
                    <p className="text-xs text-muted">
                      {t("age")}: {contact.age} {t("yearsOld")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(contact)}
                    className="shrink-0 rounded-md px-3 py-1 text-xs font-semibold text-danger transition hover:bg-danger-soft"
                  >
                    {t("delete")}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">{t("showing", { from, to, total })}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || isLoading}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("previous")}
          </button>
          <span className="text-xs text-muted">
            {t("page", { page, totalPages })}
          </span>
          <button
            type="button"
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            disabled={page >= totalPages || isLoading}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("next")}
          </button>
        </div>
      </div>

      <Modal
        open={Boolean(pendingDelete)}
        tone="error"
        title={t("deleteConfirmTitle")}
        onClose={() => setPendingDelete(null)}
        actions={
          <>
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-brand-soft"
            >
              {tCommon("cancel")}
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {t("delete")}
            </button>
          </>
        }
      >
        {pendingDelete &&
          t("deleteConfirmMessage", {
            name: `${pendingDelete.firstName} ${pendingDelete.lastName}`,
          })}
      </Modal>
    </section>
  );
}
