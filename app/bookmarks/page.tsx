'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  /* PAGINATION */
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState<number | 'all'>(5)

  /* ---------------- GET USER ---------------- */
 useEffect(() => {
    const loadSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      setUser(session?.user ?? null)
      setLoading(false)
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  /* ---------------- FETCH BOOKMARKS ---------------- */
  const fetchBookmarks = async () => {
    
    if (!user) return

    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    setBookmarks(data || [])
  }

  useEffect(() => {
    fetchBookmarks()
  }, [user])
  

  /* ---------------- DELETE ---------------- */
  const deleteBookmark = async (id: string) => {
    const ok = window.confirm('Delete this bookmark?')
    if (!ok) return

    await supabase.from('bookmarks').delete().eq('id', id)
    setBookmarks((prev) => prev.filter((b) => b.id !== id))
  }

  /* ---------------- SEARCH FILTER ---------------- */
  const filtered = bookmarks.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.url.toLowerCase().includes(search.toLowerCase())
  )

  /* ---------------- PAGINATION LOGIC ---------------- */
  const totalItems = filtered.length
  const totalPages =
    perPage === 'all' ? 1 : Math.ceil(totalItems / perPage)

  const start =
    perPage === 'all' ? 0 : (page - 1) * perPage
  const end =
    perPage === 'all' ? totalItems : start + perPage

  const paginatedData = filtered.slice(start, end)

  /* Reset page when perPage/search changes */
  useEffect(() => {
    setPage(1)
  }, [perPage, search])
  

  /* ---------------- UI ---------------- */
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl rounded bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold">📑 Bookmarks</h1>

        {/* SEARCH + BACK */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md rounded border px-4 py-2"
          />

          <Link
            href="/"
            className="rounded bg-gray-700 px-4 py-2 text-white"
          >
            ← Back to Home
          </Link>
        </div>

        {/* RECORDS PER PAGE */}
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span>Show</span>
          <select
            value={perPage}
            onChange={(e) =>
              setPerPage(
                e.target.value === 'all'
                  ? 'all'
                  : Number(e.target.value)
              )
            }
            className="rounded border px-2 py-1"
          >
            {[5, 10, 15, 20, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
            <option value="all">All</option>
          </select>
          <span>entries</span>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border">
            <thead className="bg-gray-200">
              <tr>
                <th className="border px-3 py-2">#</th>
                <th className="border px-3 py-2">Title</th>
                <th className="border px-3 py-2">URL</th>
                <th className="border px-3 py-2">Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedData.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="border px-3 py-4 text-center text-gray-500"
                  >
                    No records found
                  </td>
                </tr>
              )}

              {paginatedData.map((b, i) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="border px-3 py-2 text-center">
                    {start + i + 1}
                  </td>
                  <td className="border px-3 py-2">{b.title}</td>
                  <td className="border px-3 py-2">
                    <a
                      href={b.url}
                      target="_blank"
                      className="text-blue-600 underline"
                    >
                      {b.url}
                    </a>
                  </td>
                  <td className="border px-3 py-2 text-center">
                    <button
                      onClick={() => deleteBookmark(b.id)}
                      className="rounded bg-red-500 px-3 py-1 text-white"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION CONTROLS */}
        {perPage !== 'all' && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border px-3 py-1 disabled:opacity-50"
            >
              Prev
            </button>

            <span className="text-sm">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
