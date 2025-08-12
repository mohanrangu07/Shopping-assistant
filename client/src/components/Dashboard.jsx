import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/textarea'
import { ShoppingCart, Plus, LogOut, List } from 'lucide-react'

function Dashboard({ user, onLogout }) {
  const [query, setQuery] = useState('')
  const [listName, setListName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [shoppingLists, setShoppingLists] = useState([])

  useEffect(() => {
    fetchShoppingLists()
  }, [])

  const fetchShoppingLists = async () => {
    try {
      const response = await fetch('/api/shopping/lists', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setShoppingLists(data.shopping_lists)
      }
    } catch (error) {
      console.error('Failed to fetch shopping lists:', error)
    }
  }

  const handleCreateList = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/shopping/create-list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          query: query,
          list_name: listName || `Shopping List for: ${query.slice(0, 50)}`
        })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Shopping list created successfully!')
        setQuery('')
        setListName('')
        fetchShoppingLists() // Refresh the list
      } else {
        setError(data.error || 'Failed to create shopping list')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <ShoppingCart className="h-8 w-8 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">AI Shopping Assistant</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user.username}!</span>
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Create New Shopping List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Plus className="h-5 w-5 mr-2" />
                Create New Shopping List
              </CardTitle>
              <CardDescription>
                Tell us what you need, and our AI will suggest the perfect items for you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateList} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {success && (
                  <Alert>
                    <AlertDescription>{success}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="query">What do you need?</Label>
                  <Textarea
                    id="query"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    required
                    placeholder="e.g., I want to start a mushroom farm, I need running shoes for marathon training, I want to set up a home office..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="listName">List Name (Optional)</Label>
                  <Input
                    id="listName"
                    value={listName}
                    onChange={(e) => setListName(e.target.value)}
                    placeholder="Give your list a custom name"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading}
                >
                  {loading ? 'Creating List...' : 'Create Shopping List'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Your Shopping Lists */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <List className="h-5 w-5 mr-2" />
                Your Shopping Lists
              </CardTitle>
              <CardDescription>
                View and manage your existing shopping lists.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {shoppingLists.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No shopping lists yet. Create your first one!
                </p>
              ) : (
                <div className="space-y-3">
                  {shoppingLists.map((list) => (
                    <div key={list.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{list.list_name}</h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {list.items.length} items • Created {new Date(list.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Link to={`/list/${list.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

