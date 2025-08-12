import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  ShoppingCart, 
  ArrowLeft, 
  LogOut, 
  Plus, 
  Minus, 
  Info,
  DollarSign,
  Package
} from 'lucide-react'

function ShoppingList({ user, onLogout }) {
  const { listId } = useParams()
  const [shoppingList, setShoppingList] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    fetchShoppingList()
    fetchSummary()
  }, [listId])

  const fetchShoppingList = async () => {
    try {
      const response = await fetch(`/api/shopping/lists/${listId}`, {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setShoppingList(data.shopping_list)
      } else {
        setError('Failed to load shopping list')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fetchSummary = async () => {
    try {
      const response = await fetch(`/api/shopping/lists/${listId}/summary`, {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setSummary(data)
      }
    } catch (error) {
      console.error('Failed to fetch summary:', error)
    }
  }

  const updateItemStatus = async (itemId, newStatus) => {
    try {
      const response = await fetch(`/api/shopping/items/${itemId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        // Refresh the shopping list and summary
        fetchShoppingList()
        fetchSummary()
      } else {
        setError('Failed to update item status')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'suggested':
        return <Badge variant="secondary">Suggested</Badge>
      case 'added':
        return <Badge variant="default">Added</Badge>
      case 'deleted':
        return <Badge variant="destructive">Removed</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading shopping list...</div>
      </div>
    )
  }

  if (error || !shoppingList) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertDescription>{error || 'Shopping list not found'}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/dashboard" className="mr-4">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shopping List Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{shoppingList.list_name}</CardTitle>
                <CardDescription>
                  Review the AI suggestions and customize your shopping list
                </CardDescription>
              </CardHeader>
              <CardContent>
                {error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-4">
                  {shoppingList.items.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-medium text-gray-900">{item.item_name}</h3>
                            {getStatusBadge(item.status)}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                          {item.price && (
                            <p className="text-sm font-medium text-green-600">
                              Estimated: ${item.price.toFixed(2)}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2 ml-4">
                          {item.status !== 'added' && (
                            <Button
                              size="sm"
                              onClick={() => updateItemStatus(item.id, 'added')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          )}
                          {item.status !== 'deleted' && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => updateItemStatus(item.id, 'deleted')}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                {summary ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Items:</span>
                      <span className="font-medium">{summary.total_items}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Estimated Total:</span>
                      <span className="font-medium text-green-600">
                        ${summary.total_price.toFixed(2)}
                      </span>
                    </div>
                    <hr />
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Items in Cart:</h4>
                      {summary.items.length === 0 ? (
                        <p className="text-sm text-gray-500">No items added yet</p>
                      ) : (
                        summary.items.map((item) => (
                          <div key={item.id} className="text-sm">
                            <div className="flex justify-between">
                              <span>{item.item_name}</span>
                              <span>${(item.price || 0).toFixed(2)}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {summary.total_items > 0 && (
                      <Button className="w-full mt-4">
                        <DollarSign className="h-4 w-4 mr-2" />
                        Finalize Order
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">Loading summary...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Info className="h-5 w-5 mr-2" />
                  How it works
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>• Review AI-suggested items</p>
                  <p>• Click + to add items to your cart</p>
                  <p>• Click - to remove items</p>
                  <p>• View your order summary on the right</p>
                  <p>• Finalize when ready to order</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShoppingList

