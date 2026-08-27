// Next.js API route placeholder (if using Next.js API proxy)
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { lat, lon } = req.query
  const backend = process.env.BACKEND_URL || 'http://localhost:8000'
  const resp = await fetch(`${backend}/api/weather?lat=${lat}&lon=${lon}`)
  const data = await resp.json()
  res.status(200).json(data)
}
