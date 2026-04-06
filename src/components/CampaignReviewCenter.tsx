import React, { useState } from 'react';
import { Plus, GripVertical, X, Calendar, DollarSign, Target, Tag } from 'lucide-react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';

type CampaignStatus = 'new' | 'pending_approval' | 'approved';

interface Campaign {
  id: string;
  name: string;
  description: string;
  budget: string;
  startDate: string;
  endDate: string;
  targetAudience: string;
  goals: string;
  status: CampaignStatus;
  tags: string[];
}

interface CampaignReviewCenterProps {
  campaigns?: Campaign[];
  onCampaignsChange?: (campaigns: Campaign[]) => void;
}

const ITEM_TYPE = 'CAMPAIGN';

interface CampaignCardProps {
  campaign: Campaign;
  onStatusChange: (campaignId: string, newStatus: CampaignStatus) => void;
  onDelete: (campaignId: string) => void;
}

function CampaignCard({ campaign, onStatusChange, onDelete }: CampaignCardProps) {
  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { id: campaign.id, status: campaign.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const statusColors = {
    new: 'border-blue-200 bg-blue-50/50',
    pending_approval: 'border-orange-200 bg-orange-50/50',
    approved: 'border-green-200 bg-green-50/50',
  };

  return (
    <div
      ref={drag}
      className={`
        bg-white border rounded-lg p-3 cursor-move transition-all
        ${statusColors[campaign.status]}
        ${isDragging ? 'opacity-50 shadow-lg scale-105' : 'hover:shadow-md'}
      `}
    >
      <div className="flex items-start gap-2 mb-2">
        <GripVertical className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-900 truncate">{campaign.name}</h4>
          <p className="text-xs text-slate-600 line-clamp-2 mt-1">{campaign.description}</p>
        </div>
        <button
          onClick={() => onDelete(campaign.id)}
          className="text-slate-400 hover:text-red-600 transition-colors flex-shrink-0"
          title="Delete campaign"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-1.5 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <DollarSign className="w-3 h-3" />
          <span>{campaign.budget}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3" />
          <span>{new Date(campaign.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(campaign.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Target className="w-3 h-3" />
          <span className="truncate">{campaign.targetAudience}</span>
        </div>
      </div>

      {campaign.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {campaign.tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-xs"
            >
              <Tag className="w-2.5 h-2.5" />
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

interface ColumnProps {
  status: CampaignStatus;
  title: string;
  campaigns: Campaign[];
  onDrop: (campaignId: string, newStatus: CampaignStatus) => void;
  onDelete: (campaignId: string) => void;
  color: string;
}

function Column({ status, title, campaigns, onDrop, onDelete, color }: ColumnProps) {
  const [{ isOver }, drop] = useDrop({
    accept: ITEM_TYPE,
    drop: (item: { id: string; status: CampaignStatus }) => {
      if (item.status !== status) {
        onDrop(item.id, status);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div className="flex flex-col h-full">
      <div className={`flex items-center justify-between mb-3 pb-2 border-b-2 ${color}`}>
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${color.replace('border-', 'bg-')}`}></div>
          {title}
        </h3>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
          {campaigns.length}
        </span>
      </div>

      <div
        ref={drop}
        className={`
          flex-1 space-y-2 p-3 rounded-lg border-2 border-dashed min-h-[400px]
          ${isOver ? 'bg-blue-50 border-blue-300' : 'bg-slate-50/50 border-slate-200'}
          transition-all
        `}
      >
        {campaigns.length > 0 ? (
          campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onStatusChange={onDrop}
              onDelete={onDelete}
            />
          ))
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 text-sm">
            Drop campaigns here
          </div>
        )}
      </div>
    </div>
  );
}

interface AddCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (campaign: Omit<Campaign, 'id' | 'status'>) => void;
}

function AddCampaignModal({ isOpen, onClose, onAdd }: AddCampaignModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    budget: '',
    startDate: '',
    endDate: '',
    targetAudience: '',
    goals: '',
    tags: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.budget || !formData.startDate || !formData.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    onAdd({
      name: formData.name,
      description: formData.description,
      budget: formData.budget,
      startDate: formData.startDate,
      endDate: formData.endDate,
      targetAudience: formData.targetAudience,
      goals: formData.goals,
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
    });

    // Reset form
    setFormData({
      name: '',
      description: '',
      budget: '',
      startDate: '',
      endDate: '',
      targetAudience: '',
      goals: '',
      tags: '',
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">New Campaign Proposal</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Campaign Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Campaign Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Summer Product Launch 2026"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief overview of the campaign objectives and approach..."
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all resize-none"
              />
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Budget <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder="e.g., $50,000"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all"
                required
              />
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Target Audience */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Target Audience
              </label>
              <input
                type="text"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                placeholder="e.g., Gen Z marketers, 18-30"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all"
              />
            </div>

            {/* Goals */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Campaign Goals
              </label>
              <textarea
                value={formData.goals}
                onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                placeholder="What are the key success metrics and objectives?"
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all resize-none"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Tags
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="e.g., social, paid-ads, influencer (comma-separated)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all"
              />
              <p className="text-xs text-slate-500 mt-1">Separate tags with commas</p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="px-4 py-2"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#3B82F6] hover:bg-[#2563EB] px-4 py-2"
              >
                Add Campaign
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export function CampaignReviewCenter({ campaigns: initialCampaigns = [], onCampaignsChange }: CampaignReviewCenterProps) {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleStatusChange = (campaignId: string, newStatus: CampaignStatus) => {
    const updatedCampaigns = campaigns.map((campaign) =>
      campaign.id === campaignId ? { ...campaign, status: newStatus } : campaign
    );
    setCampaigns(updatedCampaigns);
    onCampaignsChange?.(updatedCampaigns);
  };

  const handleAddCampaign = (campaignData: Omit<Campaign, 'id' | 'status'>) => {
    const newCampaign: Campaign = {
      ...campaignData,
      id: `campaign-${Date.now()}`,
      status: 'new',
    };
    const updatedCampaigns = [...campaigns, newCampaign];
    setCampaigns(updatedCampaigns);
    onCampaignsChange?.(updatedCampaigns);
  };

  const handleDeleteCampaign = (campaignId: string) => {
    if (confirm('Are you sure you want to delete this campaign?')) {
      const updatedCampaigns = campaigns.filter((c) => c.id !== campaignId);
      setCampaigns(updatedCampaigns);
      onCampaignsChange?.(updatedCampaigns);
    }
  };

  const categorizedCampaigns = {
    new: campaigns.filter((c) => c.status === 'new'),
    pending_approval: campaigns.filter((c) => c.status === 'pending_approval'),
    approved: campaigns.filter((c) => c.status === 'approved'),
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-4 mt-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Campaign Review Center</h2>
            <p className="text-sm text-slate-600 mt-1">
              Manage and track campaign proposals through the review process
            </p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#3B82F6] hover:bg-[#2563EB] flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Campaign
          </Button>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Column
            status="new"
            title="New"
            campaigns={categorizedCampaigns.new}
            onDrop={handleStatusChange}
            onDelete={handleDeleteCampaign}
            color="border-blue-500"
          />
          <Column
            status="pending_approval"
            title="Pending Approval"
            campaigns={categorizedCampaigns.pending_approval}
            onDrop={handleStatusChange}
            onDelete={handleDeleteCampaign}
            color="border-orange-500"
          />
          <Column
            status="approved"
            title="Approved"
            campaigns={categorizedCampaigns.approved}
            onDrop={handleStatusChange}
            onDelete={handleDeleteCampaign}
            color="border-green-500"
          />
        </div>

        {/* Add Campaign Modal */}
        <AddCampaignModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAdd={handleAddCampaign}
        />
      </div>
    </DndProvider>
  );
}
