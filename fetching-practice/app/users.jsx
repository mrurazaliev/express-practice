'use client';

import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { useState } from 'react';
import { Golos_Text, Unbounded } from 'next/font/google';
import { getUsers, createUser, updateUser, deleteUser } from './lib/users-api';
import styles from './users.module.css';

const golos = Golos_Text({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-body',
});
const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  weight: ['700'],
  variable: '--font-display',
});

const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export default function Users() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', age: '' });
  const [editing, setEditing] = useState(null);

  const { data, isPending, isFetching, error, refetch } = useQuery({
    queryKey: ['users', { page, search }],
    queryFn: () => getUsers({ page, name: search }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['users'] });

  const addMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      refresh();
      setForm({ name: '', age: '' });
      setSearch('');
      setPage(1);
    },
  });

  const editMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      refresh();
      setEditing(null);
    },
  });

  const statusMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: refresh,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      refresh();
    },
  });

  const fontClasses = `${golos.variable} ${unbounded.variable} ${styles.page}`;

  if (isPending) {
    return (
      <div className={fontClasses}>
        <div className={styles.shell}>
          <h1 className={styles.title}>Users</h1>
          <p className={styles.status}>Loading users…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={fontClasses}>
        <div className={styles.shell}>
          <h1 className={styles.title}>Users</h1>
          <div className={`${styles.panel} ${styles.panelPad}`}>
            <p className={styles.error}>Could not load users: {error.message}</p>
            <p className={styles.status}>
              Check that the backend is running on port 4000.
            </p>
            <button className={`${styles.btn} ${styles.outline}`} onClick={() => refetch()}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { data: users, totalPages, totalCount } = data;

  return (
    <div className={fontClasses}>
      <div className={styles.shell}>
        <header className={styles.head}>
          <h1 className={styles.title}>Users</h1>
          <span className={styles.status}>
            {isFetching ? 'Updating…' : `${totalCount} in total`}
          </span>
        </header>

        {statusMutation.isError && (
          <p className={styles.error}>
            Could not change status: {statusMutation.error.message}
          </p>
        )}

        <div className={`${styles.panel} ${styles.panelPad}`}>
          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              addMutation.mutate({ name: form.name, age: Number(form.age) });
            }}
          >
            <input
              className={styles.input}
              aria-label="Name"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className={styles.input}
              aria-label="Age"
              placeholder="Age"
              type="number"
              min="0"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
            />
            <button
              className={`${styles.btn} ${styles.primary}`}
              disabled={addMutation.isPending}
            >
              Add user
            </button>
          </form>
          {addMutation.isError && (
            <p className={styles.error}>{addMutation.error.message}</p>
          )}
        </div>

        <div className={`${styles.panel} ${styles.panelPad}`}>
          <input
            className={`${styles.input} ${styles.search}`}
            aria-label="Search by name"
            placeholder="Search by name"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className={styles.panel}>
          {users.length === 0 ? (
            <div className={styles.empty}>
              {search ? (
                <>
                  <p>No users match “{search}”.</p>
                  <button
                    className={`${styles.btn} ${styles.outline}`}
                    onClick={() => setSearch('')}
                  >
                    Clear search
                  </button>
                </>
              ) : (
                <p>No users yet. Add the first one above.</p>
              )}
            </div>
          ) : (
            <ul className={styles.list}>
              {users.map((u) =>
                editing?.id === u.id ? (
                  <li key={u.id} className={styles.editRow}>
                    <input
                      className={styles.input}
                      aria-label="Name"
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    />
                    <input
                      className={styles.input}
                      aria-label="Age"
                      type="number"
                      min="0"
                      value={editing.age}
                      onChange={(e) => setEditing({ ...editing, age: e.target.value })}
                    />
                    <label className={styles.activeLabel}>
                      <input
                        className={styles.check}
                        type="checkbox"
                        checked={editing.status}
                        onChange={(e) =>
                          setEditing({ ...editing, status: e.target.checked })
                        }
                      />
                      Active
                    </label>
                    <div className={styles.editActions}>
                      <button
                        className={`${styles.btn} ${styles.primary}`}
                        disabled={editMutation.isPending}
                        onClick={() =>
                          editMutation.mutate({
                            id: u.id,
                            name: editing.name,
                            age: Number(editing.age),
                            status: editing.status,
                          })
                        }
                      >
                        Save changes
                      </button>
                      <button
                        className={`${styles.btn} ${styles.outline}`}
                        onClick={() => setEditing(null)}
                      >
                        Cancel
                      </button>
                      {editMutation.isError && (
                        <span className={styles.error}>{editMutation.error.message}</span>
                      )}
                    </div>
                  </li>
                ) : (
                  <li key={u.id} className={styles.row}>
                    <input
                      type="checkbox"
                      className={styles.tick}
                      checked={u.status}
                      disabled={statusMutation.isPending}
                      aria-label={`${u.name}: active`}
                      onChange={(e) =>
                        statusMutation.mutate({
                          id: u.id,
                          name: u.name,
                          age: u.age,
                          status: e.target.checked,
                        })
                      }
                    />
                    <span className={`${styles.avatar} ${styles['t' + (u.id % 5)]}`}>
                      {initials(u.name)}
                    </span>
                    <div className={styles.who}>
                      <div className={styles.name}>{u.name}</div>
                      <div className={styles.meta}>{u.age} years old</div>
                    </div>
                    <div className={styles.actions}>
                      <button
                        className={`${styles.btn} ${styles.ghost}`}
                        onClick={() =>
                          setEditing({
                            id: u.id,
                            name: u.name,
                            age: u.age,
                            status: u.status,
                          })
                        }
                      >
                        Edit
                      </button>
                      <button
                        className={`${styles.btn} ${styles.ghost} ${styles.danger}`}
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(u.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}

          <div className={styles.foot}>
            <span>
              Page {page} of {totalPages}
            </span>
            <div className={styles.pager}>
              <button
                className={`${styles.btn} ${styles.ghost} ${styles.outline}`}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <button
                className={`${styles.btn} ${styles.ghost} ${styles.outline}`}
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
