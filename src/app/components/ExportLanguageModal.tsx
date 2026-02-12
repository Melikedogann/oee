import { Modal, Group, Stack, Text, Button, Radio } from "@mantine/core";
import { useState } from "react";
import { FileDown } from "lucide-react";
import { useMediaQuery } from "@mantine/hooks";

interface ExportLanguageModalProps {
    opened: boolean;
    onClose: () => void;
    onConfirm: (lang: "tr" | "en") => void;
    title?: string;
}

export function ExportLanguageModal({ opened, onClose, onConfirm, title }: ExportLanguageModalProps) {
    const [selectedLang, setSelectedLang] = useState<"tr" | "en">("tr");
    const isMobile = useMediaQuery("(max-width: 50em)");

    const handleConfirm = () => {
        onConfirm(selectedLang);
        onClose();
    };

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={
                <Group gap="xs">
                    <FileDown size={20} />
                    <Text fw={600}>{title || "PDF İndir / Download PDF"}</Text>
                </Group>
            }
            centered
            fullScreen={isMobile}
        >
            <Stack gap="lg">
                <Text size="sm" c="dimmed">
                    Lütfen rapor dilini seçiniz / Please select report language:
                </Text>

                <Radio.Group
                    value={selectedLang}
                    onChange={(val) => setSelectedLang(val as "tr" | "en")}
                    name="exportLanguage"
                >
                    <Group mt="xs">
                        <Radio value="tr" label="Türkçe" />
                        <Radio value="en" label="English" />
                    </Group>
                </Radio.Group>

                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={onClose}>
                        İptal / Cancel
                    </Button>
                    <Button onClick={handleConfirm}>
                        İndir / Download
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
