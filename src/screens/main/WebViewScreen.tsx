import React, { useRef } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { WebView } from 'react-native-webview';

export default function WebViewScreen({ route, navigation }: any) {
  const { title } = route.params;
  const webviewRef = useRef<WebView>(null);

  // Simple local HTML string representing course content
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
        <style>
          body { 
            font-family: 'Inter', -apple-system, sans-serif; 
            padding: 30px 20px; 
            color: #2c3e50; 
            line-height: 1.6; 
            background: #fff;
          }
          .progress-bar {
            height: 6px;
            background: #f1f3f5;
            border-radius: 3px;
            margin-bottom: 30px;
            overflow: hidden;
          }
          .progress-fill {
            width: 35%;
            height: 100%;
            background: #3498db;
          }
          h1 { font-size: 28px; font-weight: 800; color: #1a1a1a; margin-bottom: 10px; }
          .lesson-meta { font-size: 14px; color: #7f8c8d; margin-bottom: 30px; }
          .card { 
            background: #f8f9fa; 
            padding: 24px; 
            border-radius: 20px; 
            margin-bottom: 24px; 
            border: 1px solid #e9ecef;
          }
          h2 { font-size: 20px; font-weight: 700; margin-top: 0; color: #34495e; }
          p { font-size: 16px; color: #546e7a; }
          .locked { opacity: 0.6; grayscale: 100%; }
          .badge { 
            display: inline-block; 
            padding: 4px 10px; 
            background: #e3f2fd; 
            color: #3498db; 
            border-radius: 6px; 
            font-size: 12px; 
            font-weight: 800; 
            text-transform: uppercase;
            margin-bottom: 10px;
          }
          button { 
            background: #3498db; 
            color: white; 
            border: none; 
            padding: 18px; 
            border-radius: 14px; 
            font-size: 18px; 
            font-weight: 700;
            width: 100%; 
            margin-top: 20px;
            box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
            cursor: pointer;
            -webkit-tap-highlight-color: transparent;
          }
          button:active { transform: scale(0.98); opacity: 0.9; }
        </style>
      </head>
      <body>
        <div class="progress-bar"><div class="progress-fill"></div></div>
        <h1>${title}</h1>
        <div class="lesson-meta">Lesson 1 of 5 • 12 mins read</div>
        
        <div class="card">
          <div class="badge">In Progress</div>
          <h2>1. Introduction to Concepts</h2>
          <p>Welcome to this immersive learning experience. In this first module, we explore the fundamental architecture that drives innovation in this field.</p>
        </div>

        <div class="card locked">
          <div class="badge" style="background:#f1f3f5; color:#adb5bd">Locked</div>
          <h2>2. Advanced Implementations</h2>
          <p>This content will unlock once you complete the initial assessment.</p>
        </div>

        <button onclick="sendToNative()">Mark as Complete</button>

        <script>
          // Send message to React Native
          function sendToNative() {
            window.ReactNativeWebView.postMessage(JSON.stringify({ action: 'COMPLETE_COURSE' }));
          }

          // Receive message from React Native (Bidirectional communication)
          document.addEventListener('message', function(event) {
            alert("Received from Native: " + event.data);
          });
          window.addEventListener('message', function(event) {
            alert("Received from Native window: " + event.data);
          });
        </script>
      </body>
    </html>
  `;

  const INJECTED_JAVASCRIPT = `
    console.log("App Started");
    true;
  `;

  const onMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.action === 'COMPLETE_COURSE') {
        Alert.alert(
          'Course Completed!',
          'You have finished reading the material.',
          [
            {
              text: 'Acknowledge via WebView', onPress: () => {
                webviewRef.current?.injectJavaScript(`
                document.body.style.backgroundColor = '#e8f8f5';
                alert('Course completion acknowledged by Native App!');
                true;
              `);
              }
            },
            { text: 'Go Back', onPress: () => navigation.goBack() }
          ]
        );
      }
    } catch (e) {
      console.log('Error parsing WebView message', e);
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webviewRef}
        originWhitelist={['*']}
        source={{ html: htmlContent, headers: { 'X-Custom-Header': 'MiniLMS-App' } }} // Communication via headers
        injectedJavaScript={INJECTED_JAVASCRIPT} // JS Injection
        onMessage={onMessage} // Receive from Webview
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  webview: { flex: 1 }
});
