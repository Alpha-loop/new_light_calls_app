import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme/ThemeContext";

export interface NoteEditorHandle {
  // contextLabel is shown at the top of the sheet (e.g. "John
  // 3") so it's clear what the note being written is attached
  // to; existingContent pre-fills the sheet when editing a note
  // that already exists rather than always starting blank.
  open: (params: {
    contextLabel?: string;

    existingContent?: string;

    onSave: (
      content: string
    ) => void;
  }) => void;
}

// Was a @gorhom/bottom-sheet modal. With Android edge-to-edge
// (enabled in app.config.js) the window no longer resizes for the
// keyboard, so the sheet's own keyboard handling left the text box
// hidden behind the keyboard. A plain Modal with a
// KeyboardAvoidingView lifts the editor above the keyboard on both
// platforms.
const NoteEditorSheet = forwardRef<
  NoteEditorHandle,
  {}
>((_props, ref) => {
  const { colors } = useTheme();

  const insets = useSafeAreaInsets();

  const [visible, setVisible] =
    useState(false);

  const [
    contextLabel,
    setContextLabel,
  ] = useState<
    string | undefined
  >(undefined);

  const [
    content,
    setContent,
  ] = useState("");

  const saveHandlerRef =
    useRef<
      (content: string) => void
    >(() => {});

  useImperativeHandle(
    ref,
    () => ({
      open: ({
        contextLabel: label,
        existingContent,
        onSave,
      }) => {
        setContextLabel(label);

        setContent(
          existingContent ?? ""
        );

        saveHandlerRef.current =
          onSave;

        setVisible(true);
      },
    }),
    []
  );

  const close = () => {
    Keyboard.dismiss();

    setVisible(false);
  };

  const handleSave = () => {
    if (!content.trim()) {
      return;
    }

    saveHandlerRef.current(
      content.trim()
    );

    close();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
      >
        <Pressable
          style={styles.backdrop}
          onPress={close}
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom:
                Platform.OS === "ios"
                  ? 16
                  : 16 + insets.bottom,
            },
          ]}
        >
          <View
            style={[
              styles.handle,
              { backgroundColor: colors.border },
            ]}
          />

          <View
            style={styles.headerRow}
          >
            <TouchableOpacity
              onPress={close}
              hitSlop={10}
            >
              <Text
                style={[
                  styles.cancelText,
                  { color: colors.textMuted },
                ]}
              >
                Cancel
              </Text>
            </TouchableOpacity>

            <Text
              numberOfLines={1}
              style={[
                styles.title,
                { color: colors.textPrimary },
              ]}
            >
              {contextLabel
                ? `Note — ${contextLabel}`
                : "New Note"}
            </Text>

            <TouchableOpacity
              onPress={handleSave}
              disabled={!content.trim()}
              hitSlop={10}
            >
              <Text
                style={[
                  styles.saveText,
                  {
                    color: content.trim()
                      ? colors.primary
                      : colors.textMuted,
                  },
                ]}
              >
                Save
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Write your thoughts, prayers or reflections…"
            placeholderTextColor={colors.textMuted}
            multiline
            autoFocus
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.textPrimary,
              },
            ]}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

export default NoteEditorSheet;

const styles = StyleSheet.create({
  flex: {
    flex: 1,

    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,

    backgroundColor: "rgba(0,0,0,0.45)",
  },

  sheet: {
    borderTopLeftRadius: 20,

    borderTopRightRadius: 20,

    paddingHorizontal: 20,

    paddingTop: 10,
  },

  handle: {
    alignSelf: "center",

    width: 40,

    height: 4,

    borderRadius: 2,

    marginBottom: 12,
  },

  headerRow: {
    flexDirection: "row",

    justifyContent:
      "space-between",

    alignItems: "center",

    marginBottom: 14,
  },

  title: {
    fontSize: 16,

    fontWeight: "700",

    flex: 1,

    marginHorizontal: 12,

    textAlign: "center",
  },

  cancelText: {
    fontSize: 14,

    fontWeight: "600",
  },

  saveText: {
    fontSize: 14,

    fontWeight: "700",
  },

  input: {
    height: 180,

    borderRadius: 14,

    padding: 14,

    fontSize: 15,

    lineHeight: 22,

    textAlignVertical: "top",
  },
});
