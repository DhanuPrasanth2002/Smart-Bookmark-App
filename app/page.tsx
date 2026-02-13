'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')

  const [showPopup, setShowPopup] = useState(false)

  /* ---------------- URL VALIDATION ---------------- */
  const urlRegex =
    /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/

  const normalizeUrl = (url: string) => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`
    }
    return url
  }

  /* ---------------- AUTH SESSION ---------------- */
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

  /* ---------------- LOGIN ---------------- */
  const login = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        queryParams: {
          prompt: 'select_account',
        },
      },
    })
  }

  /* ---------------- LOGOUT ---------------- */
  const logout = async () => {
    await supabase.auth.signOut()
  }

  /* ---------------- ADD BOOKMARK ---------------- */
  const addBookmark = async () => {
    if (!user) {
      alert('Please login first')
      return
    }

    if (!title.trim() || !url.trim()) {
      alert('Title and URL are required')
      return
    }

    const finalUrl = normalizeUrl(url)

    if (!urlRegex.test(finalUrl)) {
      alert('Please enter a valid URL')
      return
    }

    const { error } = await supabase.from('bookmarks').insert({
      title,
      url: finalUrl,
      user_id: user.id,
    })

    if (error) {
      alert(error.message)
      return
    }

    // reset form
    setTitle('')
    setUrl('')

    // ✅ show success popup
    setShowPopup(true)
    setTimeout(() => setShowPopup(false), 2000)
  }

  /* ---------------- LOADING GUARD ---------------- */
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  /* ---------------- UI ---------------- */
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50">
      <main className="relative w-96 rounded-xl bg-white p-6 shadow">
        <div className="mb-4 flex flex-col items-center gap-2">
          <Image
            src="/next.svg"
            alt="Next.js logo"
            width={100}
            height={20}
          />
          <h1 className="text-2xl font-bold">Smart Bookmark</h1>
        </div>

        {/* NOT LOGGED IN */}
        {!user && (
          <button
            onClick={login}
            className="w-full rounded bg-black px-4 py-2 text-white"
          >
            Login with Google
          </button>
        )}

        {/* LOGGED IN */}
        {user && (
          <>
            <p className="mb-3 text-sm text-gray-600">
              Welcome,{' '}
              <span className="font-semibold text-gray-800">
                {user.user_metadata.full_name}
              </span>
            </p>

            {/* TITLE */}
            <div className="mb-3">
              <label className="mb-1 block text-sm font-bold text-gray-700">
                Title
              </label>
              <input
                type="text"
                placeholder="Enter the title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded border px-3 py-2 focus:border-green-500 focus:outline-none"
              />
            </div>

            {/* URL */}
            <div className="mb-4">
              <label className="mb-1 block text-sm font-bold text-gray-700">
                URL
              </label>
              <input
                type="url"
                placeholder="Enter the URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded border px-3 py-2 focus:border-green-500 focus:outline-none"
              />
            </div>

            <button
              onClick={addBookmark}
              className="mb-3 w-full rounded bg-green-600 px-4 py-2 text-white"
            >
              Add Bookmark
            </button>

            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={logout}
                className="rounded bg-red-500 px-4 py-2 text-white"
              >
                Logout
              </button>

              <Link
                href="/bookmarks"
                className="rounded bg-blue-600 px-4 py-2 text-white"
              >
                Bookmarks List
              </Link>
            </div>
          </>
        )}

        {/* ✅ SUCCESS POPUP */}
        {showPopup && (
          <div className="fixed top-5 right-5 rounded bg-green-600 px-4 py-2 text-white shadow-lg">
            ✅ Bookmark added successfully
          </div>
        )}
      </main>
    </div>
  )
}
