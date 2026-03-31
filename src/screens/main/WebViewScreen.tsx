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
        <style>
          body { font-family: -apple-system, sans-serif; padding: 20px; color: #333; }
          h1 { color: #2c3e50; }
          .lesson { background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
          button { background: #3498db; color: white; border: none; padding: 10px 15px; border-radius: 5px; font-size: 16px; width: 100%; margin-top: 20px;}
        </style>
      </head>
      <body>
        <h1>${title} Content</h1>
        <div class="lesson">
          <h2>Lesson 1: Introduction</h2>
          <p>Welcome to this course! In this lesson, we will cover the basics.</p>
        </div>
        <div class="lesson">
          <h2>Lesson 2: Advanced Topics</h2>
          <p>This section is locked until you complete Lesson 1.</p>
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
