import { useEffect, useState } from "react";

export default function UsersComponent({ apiUrl }) {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ total: 0, admins: 0 });

  useEffect(() => {
    setLoading(true);

    fetch(apiUrl + "/users?search=" + search)
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e);
        setLoading(false);
      });
  }, [search]);

  useEffect(() => {
    const filtered = users.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [users, search]);

  useEffect(() => {
    const total = filteredUsers.length;
    const admins = filteredUsers.filter((u) => u.isAdmin).length;

    setStats({ total, admins });
  }, [filteredUsers]);

  function handleSearch(e) {
    setSearch(e.target.value);
  }

  function renderUsers() {
    return filteredUsers.map((user, index) => (
      <div
        key={index}
        className="flex items-center justify-between gap-4 rounded-md border border-gray-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{user.name}</span>
          <span className="text-sm text-gray-500">{user.email}</span>

          {user.isAdmin &&
            !loading &&
            stats.total > 1 &&
            (!search || search.length > 2) && (
              <span className="mt-1 inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                ADMIN
              </span>
            )}
        </div>

        <button
          onClick={() => {
            fetch(apiUrl + "/users/" + user.id, {
              method: "DELETE",
            }).then(() => {
              setUsers(users.filter((u) => u.id !== user.id));
            });
          }}
          className="rounded bg-red-50 px-3 py-1 text-sm text-red-600 hover:bg-red-100"
        >
          Delete
        </button>
      </div>
    ));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <h2 className="text-xl font-semibold text-gray-800">Users</h2>

      <input
        value={search}
        onChange={handleSearch}
        placeholder="Search user"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />

      {loading && (
        <div className="text-sm text-gray-500">Loading users...</div>
      )}

      {error && (
        <div className="text-sm text-red-600">
          Something went wrong while loading users
        </div>
      )}

      <div className="flex gap-4 text-sm text-gray-600">
        <div>Total: {stats.total}</div>
        <div>Admins: {stats.admins}</div>
      </div>

      <div className="space-y-2">{renderUsers()}</div>
    </div>
  );
}
