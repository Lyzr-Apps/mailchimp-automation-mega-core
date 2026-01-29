'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  BarChart,
  Users,
  Mail,
  TrendingUp,
  Plus,
  Loader2,
  LayoutDashboard,
  Send,
  Target,
  PieChart
} from 'lucide-react'
import { callAIAgent } from '@/lib/aiAgent'
import type { NormalizedAgentResponse } from '@/lib/aiAgent'

// Agent ID from orchestrator
const AGENT_ID = "697b528dbc6eb6293f552ab0"

// TypeScript interfaces matching REAL response schema from actual_test_response
interface AgentDetails {
  campaign_id: string
  list_id: string
  member_email: string
  folder_id: string
  merge_field_id: string
}

interface AgentResult {
  action_taken: string
  mailchimp_operation: string
  details: AgentDetails
  summary: string
}

interface AgentResponse {
  status: 'success' | 'error'
  result: AgentResult
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// Mock data for dashboard
const mockMetrics = {
  totalSubscribers: 12458,
  campaignsSent: 47,
  openRate: 24.3,
  clickRate: 3.8
}

const mockCampaigns = [
  { id: '1', name: 'Spring Sale 2026', status: 'sent', date: '2026-01-28', opens: 1250, clicks: 89 },
  { id: '2', name: 'Weekly Newsletter #12', status: 'sent', date: '2026-01-25', opens: 890, clicks: 45 },
  { id: '3', name: 'Product Launch', status: 'draft', date: '2026-01-29', opens: 0, clicks: 0 },
]

// Define screen components outside Home() to prevent re-creation
function DashboardScreen({ onNavigate }: { onNavigate: (screen: string) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Overview of your marketing campaigns</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Subscribers</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockMetrics.totalSubscribers.toLocaleString()}</div>
            <p className="text-xs text-gray-500 mt-1">Active members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Campaigns Sent</CardTitle>
            <Send className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockMetrics.campaignsSent}</div>
            <p className="text-xs text-gray-500 mt-1">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Open Rate</CardTitle>
            <Mail className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockMetrics.openRate}%</div>
            <p className="text-xs text-gray-500 mt-1">Average rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Click Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{mockMetrics.clickRate}%</div>
            <p className="text-xs text-gray-500 mt-1">Average rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            onClick={() => onNavigate('campaign')}
            className="bg-yellow-500 hover:bg-yellow-600 text-gray-900"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
          <Button
            onClick={() => onNavigate('audience')}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            <Users className="h-4 w-4 mr-2" />
            Add Subscriber
          </Button>
          <Button
            onClick={() => onNavigate('analytics')}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            <BarChart className="h-4 w-4 mr-2" />
            View Reports
          </Button>
        </CardContent>
      </Card>

      {/* Recent Campaigns */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Recent Campaigns</CardTitle>
          <CardDescription>Your latest email campaigns and their performance</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-gray-700">Campaign Name</TableHead>
                <TableHead className="text-gray-700">Status</TableHead>
                <TableHead className="text-gray-700">Sent Date</TableHead>
                <TableHead className="text-gray-700">Opens</TableHead>
                <TableHead className="text-gray-700">Clicks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockCampaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell className="font-medium text-gray-900">{campaign.name}</TableCell>
                  <TableCell>
                    <Badge
                      variant={campaign.status === 'sent' ? 'default' : 'secondary'}
                      className={campaign.status === 'sent' ? 'bg-green-500' : 'bg-gray-500'}
                    >
                      {campaign.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-700">{campaign.date}</TableCell>
                  <TableCell className="text-gray-700">{campaign.opens.toLocaleString()}</TableCell>
                  <TableCell className="text-gray-700">{campaign.clicks.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function CampaignCreatorScreen() {
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [formData, setFormData] = useState({
    campaignType: '',
    subject: '',
    fromName: '',
    replyTo: '',
    previewText: '',
    listId: '',
    content: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResponse(null)

    const message = `Create a new ${formData.campaignType} campaign with subject "${formData.subject}", from name "${formData.fromName}", reply-to "${formData.replyTo}", preview text "${formData.previewText}", for list ID "${formData.listId}" with content: ${formData.content}`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      setResponse(result.response)
    } catch (error) {
      setResponse({
        status: 'error',
        result: {},
        message: 'Failed to create campaign'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Create Campaign</h2>
        <p className="text-gray-600 mt-1">Build and send your email campaign</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Campaign Details</CardTitle>
          <CardDescription>Configure your email campaign settings</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campaign Type */}
            <div className="space-y-2">
              <Label htmlFor="campaignType" className="text-gray-700">Campaign Type</Label>
              <Select
                value={formData.campaignType}
                onValueChange={(value) => setFormData(prev => ({ ...prev, campaignType: value }))}
              >
                <SelectTrigger id="campaignType" className="border-gray-300">
                  <SelectValue placeholder="Select campaign type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regular">Regular</SelectItem>
                  <SelectItem value="plaintext">Plaintext</SelectItem>
                  <SelectItem value="rss">RSS</SelectItem>
                  <SelectItem value="variate">A/B Test</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Subject Line */}
            <div className="space-y-2">
              <Label htmlFor="subject" className="text-gray-700">Subject Line</Label>
              <Input
                id="subject"
                placeholder="Enter email subject"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="border-gray-300"
              />
            </div>

            {/* From Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fromName" className="text-gray-700">From Name</Label>
                <Input
                  id="fromName"
                  placeholder="Your Company"
                  value={formData.fromName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fromName: e.target.value }))}
                  className="border-gray-300"
                />
              </div>

              {/* Reply To */}
              <div className="space-y-2">
                <Label htmlFor="replyTo" className="text-gray-700">Reply To Email</Label>
                <Input
                  id="replyTo"
                  type="email"
                  placeholder="reply@company.com"
                  value={formData.replyTo}
                  onChange={(e) => setFormData(prev => ({ ...prev, replyTo: e.target.value }))}
                  className="border-gray-300"
                />
              </div>
            </div>

            {/* Preview Text */}
            <div className="space-y-2">
              <Label htmlFor="previewText" className="text-gray-700">Preview Text</Label>
              <Input
                id="previewText"
                placeholder="Text shown in inbox preview"
                value={formData.previewText}
                onChange={(e) => setFormData(prev => ({ ...prev, previewText: e.target.value }))}
                className="border-gray-300"
              />
            </div>

            {/* List ID */}
            <div className="space-y-2">
              <Label htmlFor="listId" className="text-gray-700">List/Segment ID</Label>
              <Input
                id="listId"
                placeholder="Enter Mailchimp list ID"
                value={formData.listId}
                onChange={(e) => setFormData(prev => ({ ...prev, listId: e.target.value }))}
                className="border-gray-300"
              />
            </div>

            {/* Email Content */}
            <div className="space-y-2">
              <Label htmlFor="content" className="text-gray-700">Email Body</Label>
              <Textarea
                id="content"
                placeholder="Enter your email content here..."
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                className="min-h-[200px] border-gray-300"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Campaign...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Create Campaign
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Response Display */}
      {response && (
        <Card className={response.status === 'error' ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}>
          <CardHeader>
            <CardTitle className={response.status === 'error' ? 'text-red-900' : 'text-green-900'}>
              {response.status === 'error' ? 'Operation Status' : 'Campaign Created Successfully'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {response.result && (
              <>
                <div>
                  <p className="text-sm font-semibold text-gray-700">Action Taken:</p>
                  <p className="text-gray-900">{response.result.action_taken}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700">Operation:</p>
                  <p className="text-gray-900">{response.result.mailchimp_operation}</p>
                </div>

                {response.result.details && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Details:</p>
                    <div className="space-y-1 text-sm text-gray-900">
                      {response.result.details.campaign_id && (
                        <p>Campaign ID: {response.result.details.campaign_id}</p>
                      )}
                      {response.result.details.list_id && (
                        <p>List ID: {response.result.details.list_id}</p>
                      )}
                    </div>
                  </div>
                )}

                {response.result.summary && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Summary:</p>
                    <p className="text-gray-900">{response.result.summary}</p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AudienceManagerScreen() {
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    status: 'subscribed',
    listId: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResponse(null)

    const message = `Add a new subscriber to list "${formData.listId}" with email "${formData.email}", first name "${formData.firstName}", last name "${formData.lastName}", and status "${formData.status}"`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      setResponse(result.response)
    } catch (error) {
      setResponse({
        status: 'error',
        result: {},
        message: 'Failed to add subscriber'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Audience Manager</h2>
        <p className="text-gray-600 mt-1">Manage your subscriber lists and segments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Subscriber Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Add Subscriber</CardTitle>
            <CardDescription>Add a new member to your mailing list</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="subscriber@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="border-gray-300"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-gray-700">First Name</Label>
                  <Input
                    id="firstName"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="border-gray-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-gray-700">Last Name</Label>
                  <Input
                    id="lastName"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="border-gray-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-gray-700">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger id="status" className="border-gray-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="subscribed">Subscribed</SelectItem>
                    <SelectItem value="unsubscribed">Unsubscribed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="cleaned">Cleaned</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="audienceListId" className="text-gray-700">List ID</Label>
                <Input
                  id="audienceListId"
                  placeholder="Enter Mailchimp list ID"
                  value={formData.listId}
                  onChange={(e) => setFormData(prev => ({ ...prev, listId: e.target.value }))}
                  className="border-gray-300"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding Subscriber...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add to List
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Subscribers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Recent Subscribers</CardTitle>
            <CardDescription>Latest additions to your lists</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded">
                <div>
                  <p className="font-medium text-gray-900">sarah.johnson@example.com</p>
                  <p className="text-sm text-gray-600">Sarah Johnson</p>
                </div>
                <Badge className="bg-green-500">subscribed</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded">
                <div>
                  <p className="font-medium text-gray-900">mike.chen@example.com</p>
                  <p className="text-sm text-gray-600">Mike Chen</p>
                </div>
                <Badge className="bg-green-500">subscribed</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded">
                <div>
                  <p className="font-medium text-gray-900">emma.davis@example.com</p>
                  <p className="text-sm text-gray-600">Emma Davis</p>
                </div>
                <Badge className="bg-yellow-500">pending</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Response Display */}
      {response && (
        <Card className={response.status === 'error' ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}>
          <CardHeader>
            <CardTitle className={response.status === 'error' ? 'text-red-900' : 'text-green-900'}>
              {response.status === 'error' ? 'Operation Status' : 'Subscriber Added Successfully'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {response.result && (
              <>
                <div>
                  <p className="text-sm font-semibold text-gray-700">Action Taken:</p>
                  <p className="text-gray-900">{response.result.action_taken}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700">Operation:</p>
                  <p className="text-gray-900">{response.result.mailchimp_operation}</p>
                </div>

                {response.result.details && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Details:</p>
                    <div className="space-y-1 text-sm text-gray-900">
                      {response.result.details.member_email && (
                        <p>Member Email: {response.result.details.member_email}</p>
                      )}
                      {response.result.details.list_id && (
                        <p>List ID: {response.result.details.list_id}</p>
                      )}
                    </div>
                  </div>
                )}

                {response.result.summary && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Summary:</p>
                    <p className="text-gray-900">{response.result.summary}</p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AnalyticsScreen() {
  const [selectedCampaign, setSelectedCampaign] = useState('')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Analytics</h2>
        <p className="text-gray-600 mt-1">Campaign performance and engagement metrics</p>
      </div>

      {/* Campaign Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Select Campaign</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
            <SelectTrigger className="border-gray-300">
              <SelectValue placeholder="Choose a campaign to analyze" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="spring-sale">Spring Sale 2026</SelectItem>
              <SelectItem value="newsletter-12">Weekly Newsletter #12</SelectItem>
              <SelectItem value="product-launch">Product Launch</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Opens</CardTitle>
            <Mail className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">1,250</div>
            <p className="text-xs text-gray-500 mt-1">24.3% open rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Clicks</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">89</div>
            <p className="text-xs text-gray-500 mt-1">3.8% click rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Bounces</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">12</div>
            <p className="text-xs text-gray-500 mt-1">0.2% bounce rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Unsubscribes</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">5</div>
            <p className="text-xs text-gray-500 mt-1">0.1% unsub rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Engagement Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Engagement Metrics</CardTitle>
          <CardDescription>Detailed performance breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Open Rate</span>
                <span className="text-sm font-bold text-gray-900">24.3%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '24.3%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Click Rate</span>
                <span className="text-sm font-bold text-gray-900">3.8%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '3.8%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Click-to-Open Rate</span>
                <span className="text-sm font-bold text-gray-900">15.6%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '15.6%' }}></div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <p className="text-sm text-gray-600">Total Recipients</p>
                <p className="text-2xl font-bold text-gray-900">5,145</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Successful Deliveries</p>
                <p className="text-2xl font-bold text-gray-900">5,133</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Home() {
  const [activeScreen, setActiveScreen] = useState('dashboard')

  return (
    <div className="min-h-screen bg-white">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-full w-64 bg-blue-900 text-white p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Marketing Hub</h1>
          <p className="text-blue-300 text-sm mt-1">Automation Platform</p>
        </div>

        <nav className="space-y-2">
          <button
            onClick={() => setActiveScreen('dashboard')}
            className={`w-full flex items-center px-4 py-3 rounded transition-colors ${
              activeScreen === 'dashboard'
                ? 'bg-blue-800 text-white'
                : 'text-blue-200 hover:bg-blue-800'
            }`}
          >
            <LayoutDashboard className="h-5 w-5 mr-3" />
            Dashboard
          </button>

          <button
            onClick={() => setActiveScreen('campaign')}
            className={`w-full flex items-center px-4 py-3 rounded transition-colors ${
              activeScreen === 'campaign'
                ? 'bg-blue-800 text-white'
                : 'text-blue-200 hover:bg-blue-800'
            }`}
          >
            <Send className="h-5 w-5 mr-3" />
            Campaign Creator
          </button>

          <button
            onClick={() => setActiveScreen('audience')}
            className={`w-full flex items-center px-4 py-3 rounded transition-colors ${
              activeScreen === 'audience'
                ? 'bg-blue-800 text-white'
                : 'text-blue-200 hover:bg-blue-800'
            }`}
          >
            <Users className="h-5 w-5 mr-3" />
            Audience Manager
          </button>

          <button
            onClick={() => setActiveScreen('analytics')}
            className={`w-full flex items-center px-4 py-3 rounded transition-colors ${
              activeScreen === 'analytics'
                ? 'bg-blue-800 text-white'
                : 'text-blue-200 hover:bg-blue-800'
            }`}
          >
            <PieChart className="h-5 w-5 mr-3" />
            Analytics
          </button>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="ml-64 p-8">
        {activeScreen === 'dashboard' && <DashboardScreen onNavigate={setActiveScreen} />}
        {activeScreen === 'campaign' && <CampaignCreatorScreen />}
        {activeScreen === 'audience' && <AudienceManagerScreen />}
        {activeScreen === 'analytics' && <AnalyticsScreen />}
      </div>
    </div>
  )
}
