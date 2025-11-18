import React, { useEffect, useState, useContext } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, Button, Avatar, Chip, Badge } from 'react-native-paper';
import { AuthContext } from '../../context/AuthContext';
import { parentAPI } from '../../services/api';
import { onNotification, onAttendanceUpdate, onGradeUpdate } from '../../services/websocket';

export default function ParentDashboard({ navigation }: any) {
  const { user, signOut } = useContext(AuthContext);
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState(0);

  useEffect(() => {
    loadChildren();

    // Subscribe to real-time updates
    const unsubscribeNotif = onNotification((data) => {
      console.log('New notification:', data);
      setNotifications(prev => prev + 1);
    });

    const unsubscribeAttendance = onAttendanceUpdate((data) => {
      console.log('Attendance updated:', data);
      loadChildren();
    });

    const unsubscribeGrade = onGradeUpdate((data) => {
      console.log('Grade updated:', data);
      loadChildren();
    });

    return () => {
      unsubscribeNotif();
      unsubscribeAttendance();
      unsubscribeGrade();
    };
  }, []);

  const loadChildren = async () => {
    try {
      const response = await parentAPI.getChildren();
      setChildren(response.data.data || []);
    } catch (error) {
      console.error('Error loading children:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadChildren();
  };

  const viewChildAttendance = (childId: string) => {
    navigation.navigate('ChildAttendance', { childId });
  };

  const viewChildGrades = (childId: string) => {
    navigation.navigate('ChildGrades', { childId });
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Title>Welcome, {user?.firstName}!</Title>
          <Paragraph>Parent Dashboard</Paragraph>
        </View>
        <View style={styles.headerActions}>
          <Button
            icon="bell"
            mode="outlined"
            onPress={() => navigation.navigate('Notifications')}
            style={styles.notificationButton}
          >
            {notifications > 0 && <Badge style={styles.badge}>{notifications}</Badge>}
          </Button>
          <Button icon="logout" mode="text" onPress={signOut}>
            Logout
          </Button>
        </View>
      </View>

      <Title style={styles.sectionTitle}>Your Children</Title>

      {children.map((child) => (
        <Card key={child.id} style={styles.card}>
          <Card.Content>
            <View style={styles.childHeader}>
              <Avatar.Text 
                size={48} 
                label={child.firstName[0] + child.lastName[0]} 
              />
              <View style={styles.childInfo}>
                <Title>{child.firstName} {child.lastName}</Title>
                <Paragraph>Grade {child.grade} - {child.class}</Paragraph>
              </View>
            </View>

            <View style={styles.statsRow}>
              <Chip icon="calendar-check">
                Attendance: {child.attendanceRate || 0}%
              </Chip>
              <Chip icon="chart-line">
                GPA: {child.gpa || 'N/A'}
              </Chip>
            </View>

            <View style={styles.actionRow}>
              <Button
                mode="outlined"
                icon="calendar"
                onPress={() => viewChildAttendance(child.id)}
                style={styles.actionButton}
              >
                Attendance
              </Button>
              <Button
                mode="outlined"
                icon="school"
                onPress={() => viewChildGrades(child.id)}
                style={styles.actionButton}
              >
                Grades
              </Button>
            </View>
          </Card.Content>
        </Card>
      ))}

      {children.length === 0 && !loading && (
        <Card style={styles.card}>
          <Card.Content>
            <Paragraph>No children found in your account.</Paragraph>
          </Card.Content>
        </Card>
      )}

      <Card style={styles.card}>
        <Card.Content>
          <Title>Quick Actions</Title>
          <Button
            mode="outlined"
            icon="cog"
            onPress={() => navigation.navigate('Settings')}
            style={styles.quickAction}
          >
            Notification Settings
          </Button>
          <Button
            mode="outlined"
            icon="message"
            onPress={() => navigation.navigate('Messages')}
            style={styles.quickAction}
          >
            Messages
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff'
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  notificationButton: {
    marginRight: 8
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4
  },
  sectionTitle: {
    padding: 16,
    paddingBottom: 8
  },
  card: {
    margin: 16,
    marginTop: 8
  },
  childHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  childInfo: {
    marginLeft: 16,
    flex: 1
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4
  },
  quickAction: {
    marginTop: 8
  }
});
