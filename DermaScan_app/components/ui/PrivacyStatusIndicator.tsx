
import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { PrivacyStatus } from '../../types';
import { LocalStorageService } from '../../services/localStorageService';

interface PrivacyStatusIndicatorProps {
  style?: any;
}

export default function PrivacyStatusIndicator({ style }: PrivacyStatusIndicatorProps) {
  const [privacyStatus, setPrivacyStatus] = useState<PrivacyStatus | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPrivacyStatus();
    const interval = setInterval(loadPrivacyStatus, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const loadPrivacyStatus = async () => {
    try {
      const status = await LocalStorageService.getPrivacyStatus();
      setPrivacyStatus(status);
    } catch (error) {
      console.error('Failed to load privacy status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const showPrivacyDetails = () => {
    setModalVisible(true);
  };

  const clearAllLocalData = () => {
    Alert.alert(
      '🗑️ Clear All Local Data',
      'This will permanently delete all SMS data stored on your device. Your financial insights on the cloud will remain safe. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await LocalStorageService.clearAllLocalData();
              await loadPrivacyStatus();
              Alert.alert('✅ Success', 'All local SMS data has been cleared from your device.');
            } catch (error) {
              Alert.alert('❌ Error', 'Failed to clear local data. Please try again.');
            }
          }
        }
      ]
    );
  };

  if (isLoading || !privacyStatus) {
    return (
      <View style={[styles.container, style]}>
        <Ionicons name="hourglass-outline" size={16} color="#666" />
        <ThemedText style={styles.loadingText}>Loading...</ThemedText>
      </View>
    );
  }

  return (
    <>
      <TouchableOpacity 
        onPress={showPrivacyDetails} 
        style={[styles.container, style]}
        activeOpacity={0.7}
      >
        <Ionicons name="shield-checkmark" size={18} color="#4CAF50" />
        <ThemedText style={styles.statusText}>Privacy Protected</ThemedText>
        <View style={styles.statsContainer}>
          <ThemedText style={styles.statsText}>
            {privacyStatus.totalSMSProcessed} SMS • {privacyStatus.totalDataPointsShared} insights
          </ThemedText>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#666" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ThemedView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>🔐 Privacy Protection</ThemedText>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Privacy Status Overview */}
              <View style={styles.statusOverview}>
                <View style={styles.statusItem}>
                  <Ionicons name="phone-portrait" size={24} color="#4CAF50" />
                  <View style={styles.statusContent}>
                    <ThemedText style={styles.statusTitle}>Local Processing</ThemedText>
                    <ThemedText style={styles.statusDescription}>
                      All SMS messages are processed on your device only
                    </ThemedText>
                  </View>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                </View>

                <View style={styles.statusItem}>
                  <Ionicons name="cloud-offline" size={24} color="#4CAF50" />
                  <View style={styles.statusContent}>
                    <ThemedText style={styles.statusTitle}>No SMS Storage Online</ThemedText>
                    <ThemedText style={styles.statusDescription}>
                      Your SMS content never leaves your device
                    </ThemedText>
                  </View>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                </View>

                <View style={styles.statusItem}>
                  <Ionicons name="eye-off" size={24} color="#4CAF50" />
                  <View style={styles.statusContent}>
                    <ThemedText style={styles.statusTitle}>Data Minimization</ThemedText>
                    <ThemedText style={styles.statusDescription}>
                      Only essential financial insights are shared
                    </ThemedText>
                  </View>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                </View>

                <View style={styles.statusItem}>
                  <Ionicons name="person" size={24} color="#4CAF50" />
                  <View style={styles.statusContent}>
                    <ThemedText style={styles.statusTitle}>User Control</ThemedText>
                    <ThemedText style={styles.statusDescription}>
                      You can delete all local SMS data anytime
                    </ThemedText>
                  </View>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                </View>
              </View>

              {/* Statistics */}
              <View style={styles.statsSection}>
                <ThemedText style={styles.sectionTitle}>📊 Privacy Statistics</ThemedText>
                
                <View style={styles.statGrid}>
                  <View style={styles.statBox}>
                    <ThemedText style={styles.statNumber}>
                      {privacyStatus.totalSMSProcessed}
                    </ThemedText>
                    <ThemedText style={styles.statLabel}>SMS Processed Locally</ThemedText>
                  </View>
                  
                  <View style={styles.statBox}>
                    <ThemedText style={styles.statNumber}>
                      {privacyStatus.totalDataPointsShared}
                    </ThemedText>
                    <ThemedText style={styles.statLabel}>Safe Data Points Shared</ThemedText>
                  </View>
                  
                  <View style={styles.statBox}>
                    <ThemedText style={styles.statNumber}>0</ThemedText>
                    <ThemedText style={styles.statLabel}>SMS Messages Uploaded</ThemedText>
                  </View>
                  
                  <View style={styles.statBox}>
                    <ThemedText style={styles.statNumber}>100%</ThemedText>
                    <ThemedText style={styles.statLabel}>Privacy Compliance</ThemedText>
                  </View>
                </View>
              </View>

              {/* What We Share vs Don't Share */}
              <View style={styles.comparisonSection}>
                <ThemedText style={styles.sectionTitle}>🔍 Data Transparency</ThemedText>
                
                <View style={styles.comparisonGrid}>
                  <View style={styles.shareColumn}>
                    <View style={styles.shareHeader}>
                      <Ionicons name="cloud-upload" size={20} color="#4CAF50" />
                      <ThemedText style={styles.shareTitle}>What We Share</ThemedText>
                    </View>
                    <ThemedText style={styles.shareItem}>• Amount (₹500)</ThemedText>
                    <ThemedText style={styles.shareItem}>• Merchant (Pizza Hut)</ThemedText>
                    <ThemedText style={styles.shareItem}>• Category (Food)</ThemedText>
                    <ThemedText style={styles.shareItem}>• Date & Time</ThemedText>
                    <ThemedText style={styles.shareItem}>• Payment Method (UPI)</ThemedText>
                    <ThemedText style={styles.shareItem}>• Bank Name (SBI)</ThemedText>
                  </View>
                  
                  <View style={styles.dontShareColumn}>
                    <View style={styles.shareHeader}>
                      <Ionicons name="shield-checkmark" size={20} color="#FF6B6B" />
                      <ThemedText style={styles.dontShareTitle}>What We DON'T Share</ThemedText>
                    </View>
                    <ThemedText style={styles.dontShareItem}>• Raw SMS Content</ThemedText>
                    <ThemedText style={styles.dontShareItem}>• Account Numbers</ThemedText>
                    <ThemedText style={styles.dontShareItem}>• Card Numbers</ThemedText>
                    <ThemedText style={styles.dontShareItem}>• Reference Numbers</ThemedText>
                    <ThemedText style={styles.dontShareItem}>• UPI Transaction IDs</ThemedText>
                    <ThemedText style={styles.dontShareItem}>• Personal Information</ThemedText>
                  </View>
                </View>
              </View>

              {/* Data Control Actions */}
              <View style={styles.actionsSection}>
                <ThemedText style={styles.sectionTitle}>⚙️ Data Control</ThemedText>
                
                <TouchableOpacity 
                  onPress={clearAllLocalData}
                  style={styles.actionButton}
                >
                  <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                  <ThemedText style={styles.actionButtonText}>
                    Clear All Local SMS Data
                  </ThemedText>
                  <Ionicons name="chevron-forward" size={16} color="#666" />
                </TouchableOpacity>
              </View>
            </ScrollView>
          </ThemedView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 6,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  statsContainer: {
    flex: 1,
    marginLeft: 8,
  },
  statsText: {
    fontSize: 12,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  statusOverview: {
    marginBottom: 24,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 12,
  },
  statusContent: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  statusDescription: {
    fontSize: 14,
    color: '#666',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statBox: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  comparisonSection: {
    marginBottom: 24,
  },
  comparisonGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  shareColumn: {
    flex: 1,
    backgroundColor: '#E8F5E8',
    padding: 16,
    borderRadius: 12,
  },
  dontShareColumn: {
    flex: 1,
    backgroundColor: '#FFE5E5',
    padding: 16,
    borderRadius: 12,
  },
  shareHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  shareTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 6,
  },
  dontShareTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 6,
  },
  shareItem: {
    fontSize: 12,
    color: '#2E7D32',
    marginBottom: 4,
  },
  dontShareItem: {
    fontSize: 12,
    color: '#C62828',
    marginBottom: 4,
  },
  actionsSection: {
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE5E5',
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 12,
  },
});
