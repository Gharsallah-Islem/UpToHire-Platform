import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Mail, Settings, AlertCircle, CheckCircle, RefreshCw, Eye, EyeOff } from 'lucide-react';
import applicationService from '@/services/application.service';

interface EmailConfig {
    enabled: boolean;
    email: string;
    host: string;
    port: number;
    configured: boolean;
}

const EmailMonitoringSettings = () => {
    const [config, setConfig] = useState<EmailConfig>({
        enabled: false,
        email: '',
        host: 'imap.gmail.com',
        port: 993,
        configured: false,
    });
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [host, setHost] = useState('imap.gmail.com');
    const [port, setPort] = useState(993);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        try {
            const data = await applicationService.getEmailConfig();
            setConfig(data);
            setEmail(data.email || '');
            setHost(data.host || 'imap.gmail.com');
            setPort(data.port || 993);
        } catch (error) {
            console.error('Error loading email config:', error);
        }
    };

    const handleSaveConfig = async () => {
        if (!email || !password) {
            toast.error('Email and App Password are required');
            return;
        }

        setLoading(true);
        try {
            await applicationService.configureEmailMonitoring({
                enabled: true,
                email,
                password,
                host,
                port,
            });

            toast.success('Email monitoring configured successfully! ✅');
            await loadConfig();
            setIsOpen(false);
            setPassword(''); // Clear password after save
        } catch (error: any) {
            console.error('Error configuring email:', error);
            toast.error(error.response?.data?.message || 'Failed to configure email monitoring');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleEnabled = async (enabled: boolean) => {
        if (!config.configured && enabled) {
            toast.error('Please configure email settings first');
            setIsOpen(true);
            return;
        }

        setLoading(true);
        try {
            await applicationService.configureEmailMonitoring({
                enabled,
                email: config.email,
                password: '', // Not changing password
                host: config.host,
                port: config.port,
            });

            toast.success(`Email monitoring ${enabled ? 'enabled' : 'disabled'}`);
            await loadConfig();
        } catch (error: any) {
            console.error('Error toggling email monitoring:', error);
            toast.error('Failed to update email monitoring');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckInbox = async () => {
        if (!config.enabled) {
            toast.error('Email monitoring is not enabled');
            return;
        }

        setChecking(true);
        try {
            const result = await applicationService.checkInbox();

            if (result.status === 'success') {
                toast.success(
                    `✅ ${result.message}\nProcessed ${result.emailsProcessed || 0} emails`,
                    { duration: 5000 }
                );
            } else if (result.status === 'disabled') {
                toast.error('Email monitoring is disabled');
            } else if (result.status === 'not_configured') {
                toast.error('Email monitoring not configured');
                setIsOpen(true);
            } else {
                toast.error(result.message || 'Failed to check inbox');
            }
        } catch (error: any) {
            console.error('Error checking inbox:', error);
            toast.error(error.response?.data?.message || 'Failed to check inbox');
        } finally {
            setChecking(false);
        }
    };

    const getProviderInfo = (host: string) => {
        if (host.includes('gmail')) return { name: 'Gmail', guide: 'https://support.google.com/accounts/answer/185833' };
        if (host.includes('outlook') || host.includes('office365')) return { name: 'Outlook', guide: 'https://support.microsoft.com/en-us/account-billing/using-app-passwords-with-apps-that-don-t-support-two-step-verification-5896ed9b-4263-e681-128a-a6f2979a7944' };
        if (host.includes('yahoo')) return { name: 'Yahoo', guide: 'https://help.yahoo.com/kb/generate-third-party-passwords-sln15241.html' };
        return { name: 'Custom', guide: '' };
    };

    const provider = getProviderInfo(host);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Mail className="h-5 w-5" />
                            Email Monitoring
                        </CardTitle>
                        <CardDescription>
                            Automatically track job application responses from your email inbox
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        {config.configured && (
                            <Switch
                                checked={config.enabled}
                                onCheckedChange={handleToggleEnabled}
                                disabled={loading}
                            />
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Status Alert */}
                {config.configured ? (
                    <Alert className={config.enabled ? 'border-green-500 bg-green-50' : 'border-gray-300'}>
                        <CheckCircle className={`h-4 w-4 ${config.enabled ? 'text-green-600' : 'text-gray-400'}`} />
                        <AlertDescription>
                            {config.enabled ? (
                                <>
                                    <strong>Active:</strong> Monitoring <strong>{config.email}</strong> every 30 minutes
                                </>
                            ) : (
                                <>
                                    <strong>Configured but disabled:</strong> {config.email}
                                </>
                            )}
                        </AlertDescription>
                    </Alert>
                ) : (
                    <Alert className="border-yellow-500 bg-yellow-50">
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                        <AlertDescription>
                            <strong>Not configured:</strong> Set up email monitoring to automatically track application responses
                        </AlertDescription>
                    </Alert>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="flex-1">
                                <Settings className="h-4 w-4 mr-2" />
                                {config.configured ? 'Update Settings' : 'Configure Email'}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Email Monitoring Settings</DialogTitle>
                                <DialogDescription>
                                    Connect your email to automatically track job application responses
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                                {/* Email Provider */}
                                <div className="space-y-2">
                                    <Label>Email Provider</Label>
                                    <Select value={host} onValueChange={setHost}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="imap.gmail.com">Gmail</SelectItem>
                                            <SelectItem value="outlook.office365.com">Outlook/Hotmail</SelectItem>
                                            <SelectItem value="imap.mail.yahoo.com">Yahoo Mail</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Email Address */}
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="your.email@gmail.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>

                                {/* App Password */}
                                <div className="space-y-2">
                                    <Label htmlFor="password">App Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="xxxx xxxx xxxx xxxx"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Use an App Password, not your regular email password
                                    </p>
                                </div>

                                {/* App Password Instructions */}
                                <Alert className="border-blue-500 bg-blue-50">
                                    <AlertCircle className="h-4 w-4 text-blue-600" />
                                    <AlertDescription>
                                        <strong>How to generate {provider.name} App Password:</strong>
                                        <ol className="mt-2 ml-4 space-y-1 text-sm list-decimal">
                                            <li>Enable 2-Step Verification in your {provider.name} account</li>
                                            <li>Go to Security Settings → App Passwords</li>
                                            <li>Generate new app password for "Mail"</li>
                                            <li>Copy the 16-character password and paste above</li>
                                        </ol>
                                        {provider.guide && (
                                            <a
                                                href={provider.guide}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:underline text-sm mt-2 inline-block"
                                            >
                                                View detailed guide →
                                            </a>
                                        )}
                                    </AlertDescription>
                                </Alert>

                                {/* Advanced Settings */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="host">IMAP Host</Label>
                                        <Input
                                            id="host"
                                            value={host}
                                            onChange={(e) => setHost(e.target.value)}
                                            disabled
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="port">Port</Label>
                                        <Input
                                            id="port"
                                            type="number"
                                            value={port}
                                            onChange={(e) => setPort(Number(e.target.value))}
                                        />
                                    </div>
                                </div>

                                <Button
                                    onClick={handleSaveConfig}
                                    disabled={loading || !email || !password}
                                    className="w-full"
                                >
                                    {loading ? 'Saving...' : 'Save Configuration'}
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {config.enabled && (
                        <Button
                            onClick={handleCheckInbox}
                            disabled={checking}
                            variant="default"
                            className="flex-1"
                        >
                            <RefreshCw className={`h-4 w-4 mr-2 ${checking ? 'animate-spin' : ''}`} />
                            {checking ? 'Checking...' : 'Check Inbox Now'}
                        </Button>
                    )}
                </div>

                {/* Info Text */}
                <p className="text-xs text-gray-500">
                    💡 The system checks your inbox every 30 minutes for job-related emails and automatically updates application statuses
                </p>
            </CardContent>
        </Card>
    );
};

export default EmailMonitoringSettings;
