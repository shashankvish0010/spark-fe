import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useSequencerStore } from '@/src/stores/sequencer-store';
import { useCampaignCreationStore } from '@/src/stores/campaign-creation-store';
import { convertVisualSequencerToPayload } from '@/src/utils/campaign';
import { 
  useCreateCampaignSequence, 
  useCreateSequence, 
  useUpdateSequence,
  useUpdateCampaign,
  useCreateUserScripts,
  useUpdateUserScript
} from '@/src/features/campaigns/hooks';
import { SequencerNode, Connection } from '@/types/campaign';
import { LINKEDIN_ACTIONS, LinkedInAction } from '@/app/sequencer/types';

export const useSequencerOperations = () => {
  const router = useRouter();
  const { setSequencerCreationFlow } = useCampaignCreationStore();
  
  // Store state and actions
  const {
    sequencer,
    addNode,
    updateNode,
    updateNodeData,
    deleteNode,
    addConnection,
    updateConnection,
    deleteConnection,
    normalizeNodeIds,
    generateNextNodeId,
    setSaving,
    setHasChanges,
    clearSequencerStore,
    setLastSavedPayload,
    setOriginalSavedMessage,
    setSavingScript,
    setEditMode,
    setLoadingExistingSequence,
  } = useSequencerStore();
  
  // API mutations
  const createCampaignSequenceMutation = useCreateCampaignSequence();
  const createStandaloneSequenceMutation = useCreateSequence();
  const updateSequenceMutation = useUpdateSequence();
  const updateCampaignMutation = useUpdateCampaign();
  const createUserScriptsMutation = useCreateUserScripts();
  const updateUserScriptsMutation = useUpdateUserScript();
  
  // Save sequence operations
  const saveSequencer = useCallback(async (
    sequencerData: typeof sequencer,
    campaignId: string | null,
    isEditMode: boolean
  ) => {
    try {
      setSaving(true);
      
      // Auto-normalize IDs if needed
      const hasNonSequentialIds = sequencerData.nodes.some(node => {
        const match = node.id.match(/^node_(\d+)$/);
        if (!match) return false;
        const nodeNumber = parseInt(match[1]);
        return nodeNumber > 1000;
      });
      
      let sequencerToSave = sequencerData;
      
      if (hasNonSequentialIds) {
        // Normalize IDs before saving
        normalizeNodeIds();
        sequencerToSave = { ...sequencerData }; // Use normalized version
        toast.success('Node IDs automatically normalized before saving');
      }
      
      const payload = convertVisualSequencerToPayload(sequencerToSave);
      
      if (campaignId) {
        if (isEditMode) {
          // Update existing campaign sequence
          await updateSequenceMutation.mutateAsync({
            campaignId: campaignId,
            data: {
              name: payload.name,
              payload: {
                steps: payload.steps,
                config: payload.config
              }
            }
          });
          toast.success('Campaign sequence updated!');
        } else {
          // Save as part of new campaign sequence
          const result = await createCampaignSequenceMutation.mutateAsync({
            id: campaignId,
            name: payload.name,
            payload: {
              steps: payload.steps,
              config: payload.config
            }
          });
          
          // Extract sequenceId from response and update campaign
          // Handle different response structures: result.sequence.id or result.data?.sequenceId
          const sequenceId = (result as any).data?.sequenceId || result.sequence?.id || (result as any).sequenceId;
          if (sequenceId) {
            try {
              await updateCampaignMutation.mutateAsync({
                id: campaignId,
                data: { sequenceId },
              });
            } catch (error) {
              console.error('Error updating campaign with sequenceId:', error);
              // Don't block navigation, but log the error
              toast.error('Sequence created but failed to update campaign');
            }
          } else {
            console.warn('No sequenceId found in response:', result);
          }
          
          toast.success('Campaign sequence saved! Redirecting to next step...');
          router.push(`/campaigns/create/configuration/${campaignId}`);
        }
      } else {
        // Save as standalone sequence
        const result = await createStandaloneSequenceMutation.mutateAsync({
          name: payload.name,
          payload: {
            steps: payload.steps,
            config: payload.config
          }
        });
        
        console.log('API Response:', result);
        const sequenceId = result.sequence.id;
        if (!sequenceId) {
          console.error('No sequence ID returned from API:', result);
          throw new Error('No sequence ID returned from API');
        }
        toast.success('Sequence saved successfully!');
        
        // Set the saved state before clearing the store
        setLastSavedPayload(payload);
        setHasChanges(false);
        
        // Clear the store after successful standalone sequence save
        if (typeof clearSequencerStore === 'function') {
          console.log('Clearing sequencer store...');
          
          // Clear localStorage first
          if (typeof window !== 'undefined') {
            localStorage.removeItem('sequencer-store');
            console.log('localStorage cleared');
          }
          
          // Clear the store
          clearSequencerStore();
          console.log('Sequencer store cleared successfully');
          
          // Additional cleanup - force clear the store state
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('sequencer-store');
              console.log('Additional localStorage cleanup completed');
            }
          }, 100);
        } else {
          console.error('clearSequencerStore function not available');
        }
        
        if (campaignId) {
          router.push(`/campaigns/create?sequenceId=${sequenceId}`);
        }
      }
      
      // Set the saved state for all successful saves
      setLastSavedPayload(payload);
      setHasChanges(false);
    } catch (error) {
      console.error('Save sequence error:', error);
      const errorMessage = campaignId 
        ? 'Failed to save campaign sequence. Please try again.'
        : 'Failed to save standalone sequence. Please try again.';
      toast.error(errorMessage);
      throw error;
    } finally {
      setSaving(false);
    }
  }, [
    createCampaignSequenceMutation,
    createStandaloneSequenceMutation,
    updateSequenceMutation,
    updateCampaignMutation,
    setSaving,
    setLastSavedPayload,
    setHasChanges,
    normalizeNodeIds,
    clearSequencerStore,
    router
  ]);
  
  // Create LinkedIn node
  const createLinkedInNode = useCallback((action: LinkedInAction, position: { x: number; y: number }) => {
    const actionConfig = LINKEDIN_ACTIONS.find(a => a.value === action);
    
    const getNodeProperties = (action: LinkedInAction) => {
      switch (action) {
        case 'open_profile':
          return {
            hasCondition: true,
            conditionText: "Profile viewed?",
            linkedinMessageType: undefined
          };
        case 'connection_request':
          return {
            hasCondition: false,
            conditionText: undefined,
            linkedinMessageType: undefined
          };
        case 'connection_accepted':
          return {
            hasCondition: true,
            conditionText: "Connection accepted?",
            linkedinMessageType: undefined
          };
        case 'inmail_credits_left':
          return {
            hasCondition: true,
            conditionText: "inMail credits left?",
            linkedinMessageType: undefined
          };
        default:
          return {
            hasCondition: false,
            conditionText: undefined,
            linkedinMessageType: undefined
          };
      }
    };
    
    const nodeProps = getNodeProperties(action);
    
    const newNode: SequencerNode = {
      id: generateNextNodeId(),
      type: "linkedin",
      channel: "linkedin",
      position: { x: position.x - 200, y: position.y - 100 },
      data: {
        title: actionConfig?.label || action,
        description: actionConfig?.description || "",
        linkedinAction: action,
        hasCondition: nodeProps.hasCondition,
        conditionText: nodeProps.conditionText,
        linkedinMessageType: nodeProps.linkedinMessageType
      }
    };
    
    return newNode;
  }, [generateNextNodeId]);
  
  // Save script
  const saveScript = useCallback(async (node: SequencerNode) => {
    // Allow both 'action' and 'send_inmail' node types
    if (node.type !== 'action' && node.type !== 'send_inmail') return;
    
    const { message, subject, messageId } = node.data;
    const { channel } = node;
    
    if (!message) {
      console.error('No message to save');
      return;
    }
    
    try {
      setSavingScript(true);
      
      // API only accepts 'custom' | 'ai' for messageType
      // The node's messageType ('InMail' for send_inmail nodes) is for UI purposes only
      const apiMessageType: 'custom' | 'ai' = 'custom';
      
      if (messageId) {
        // Update existing script
        await updateUserScriptsMutation.mutateAsync({
          scriptId: messageId,
          data: {
            message,
            messageType: apiMessageType,
            channel: channel as any
          }
        });
        
        setOriginalSavedMessage(message);
        toast.success('Script updated successfully!');
      } else {
        // Create new script
        const result = await createUserScriptsMutation.mutateAsync({
          message,
          messageType: apiMessageType,
          messageFormat: 'text',
          channel: channel as any,
          subject
        });
        
        updateNodeData(node.id, {
          messageId: result.data.messageId,
          messageFormat: 'text'
        });
        
        setOriginalSavedMessage(message);
        toast.success('Script saved successfully!');
      }
    } catch (error) {
      toast.error('Failed to save script. Please try again.');
    } finally {
      setSavingScript(false);
    }
  }, [
    setSavingScript,
    setOriginalSavedMessage,
    updateUserScriptsMutation,
    createUserScriptsMutation,
    updateNodeData
  ]);
  
  // Load existing sequence
  const loadExistingSequence = useCallback(async (sequenceData: any, sequenceName: string) => {
    try {
      setLoadingExistingSequence(true);
      
      const existingSequencer = convertBackendSequenceToVisual(sequenceData, sequenceName);
      
      // Update store with loaded sequence
      useSequencerStore.getState().setSequencer(existingSequencer);
      setEditMode(true);
      
      toast.success('Existing sequence loaded successfully!');
    } catch (error) {
      toast.error('Failed to load existing sequence. Please try again.');
    } finally {
      setLoadingExistingSequence(false);
    }
  }, [setLoadingExistingSequence, setEditMode]);
  
  // Convert backend sequence to visual format
  const convertBackendSequenceToVisual = useCallback((backendSequence: any, sequenceName: string) => {
    const nodes: SequencerNode[] = [];
    const connections: Connection[] = [];
    
    const baseX = 100;
    const baseY = 100;
    const nodeSpacing = 250;
    
    if (!Array.isArray(backendSequence)) {
      return {
        id: `edit_${Date.now()}`,
        name: sequenceName,
        description: 'Error: Invalid sequence data',
        nodes: [],
        connections: [],
        isActive: false
      };
    }
    
    // First pass: create all nodes
    const nodeMap = new Map<string, any>();
    
    backendSequence.forEach((step: any, index: number) => {
      const x = baseX + (index * nodeSpacing);
      const y = baseY;
      
      nodeMap.set(step.id, { step, x, y });
      
      let nodeData: any = {
        title: '',
        messageType: 'custom'
      };
      
      // Set title and description based on step type
      if (step.type === 'trigger') {
        nodeData.title = step.trigger?.event || 'Trigger';
        nodeData.description = 'Campaign starting point';
      } else if (step.type === 'action') {
        nodeData.title = step.content?.subject || 'Send Message';
        nodeData.description = step.content?.subject || 'Send message';
        nodeData.subject = step.content?.subject;
        nodeData.message = step.content?.message;
        nodeData.messageId = step.content?.messageId;
        nodeData.messageType = step.content?.messageType || 'custom';
        nodeData.messageFormat = step.content?.messageFormat || 'html';
      } else if (step.type === 'send_inmail') {
        nodeData.title = 'Send InMail';
        nodeData.description = step.content?.subject || 'Send InMail message';
        nodeData.subject = step.content?.subject;
        nodeData.message = step.content?.message;
        nodeData.messageId = step.content?.messageId;
        nodeData.messageType = 'InMail';
        nodeData.messageFormat = step.content?.messageFormat || 'html';
      } else if (step.type === 'linkedin') {
        const linkedinAction = step.linkedinAction;
        if (linkedinAction) {
          const actionTitles: { [key: string]: string } = {
            'open_profile': 'Lead is open profile',
            'connection_request': 'Send Connection Request',
            'connection_accepted': 'Connection Accepted',
            'inmail_credits_left': 'inMail Credits Left'
          };
          
          nodeData.title = actionTitles[linkedinAction.type] || linkedinAction.type;
          nodeData.description = linkedinAction.conditionText || 'LinkedIn action';
          nodeData.linkedinAction = linkedinAction.type;
          nodeData.hasCondition = linkedinAction.hasCondition;
          nodeData.conditionText = linkedinAction.conditionText;
          nodeData.linkedinMessageType = linkedinAction.messageType;
        } else {
          nodeData.title = 'LinkedIn Action';
          nodeData.description = 'LinkedIn action';
        }
      } else if (step.type === 'condition') {
        nodeData.title = 'Condition Check';
        nodeData.description = 'Decision point in sequence';
      }
      
      const node: SequencerNode = {
        id: step.id,
        type: step.type,
        channel: step.channel,
        position: { x, y },
        data: nodeData
      };
      
      nodes.push(node);
    });
    
    // Second pass: create connections
    backendSequence.forEach((step: any) => {
      if (step.executeAfter) {
        const connection = {
          id: `conn_${step.executeAfter.stepId}_${step.id}`,
          source: step.executeAfter.stepId,
          target: step.id,
          delay: step.executeAfter.delay,
          delayUnit: step.executeAfter.delayUnit
        };
        connections.push(connection);
      }
      
      if (step.type === 'linkedin' && step.conditions) {
        if (step.conditions.yes) {
          const yesConnection = {
            id: `conn_${step.id}_${step.conditions.yes.stepId}_yes`,
            source: step.id,
            target: step.conditions.yes.stepId,
            delay: step.conditions.yes.delay || 0,
            delayUnit: step.conditions.yes.delayUnit || 'minutes',
            condition: 'yes' as const
          };
          connections.push(yesConnection);
        }
        
        if (step.conditions.no) {
          const noConnection = {
            id: `conn_${step.id}_${step.conditions.no.stepId}_no`,
            source: step.id,
            target: step.conditions.no.stepId,
            delay: step.conditions.no.delay || 0,
            delayUnit: step.conditions.no.delayUnit || 'minutes',
            condition: 'no' as const
          };
          connections.push(noConnection);
        }
      }
    });
    
    return {
      id: `edit_${Date.now()}`,
      name: sequenceName,
      description: 'Loaded from existing campaign',
      nodes,
      connections,
      isActive: false
    };
  }, []);
  
  return useMemo(() => ({
    // Core operations
    saveSequencer,
    createLinkedInNode,
    saveScript,
    loadExistingSequence,
    
    // Node operations
    addNode,
    updateNode,
    updateNodeData,
    deleteNode,
    
    // Connection operations
    addConnection,
    updateConnection,
    deleteConnection,
    
    // Utility operations
    normalizeNodeIds,
    generateNextNodeId,
  }), [
    saveSequencer,
    createLinkedInNode,
    saveScript,
    loadExistingSequence,
    addNode,
    updateNode,
    updateNodeData,
    deleteNode,
    addConnection,
    updateConnection,
    deleteConnection,
    normalizeNodeIds,
    generateNextNodeId,
  ]);
};
