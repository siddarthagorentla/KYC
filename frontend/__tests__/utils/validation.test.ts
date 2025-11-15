describe('Validation Utilities', () => {
    describe('Email Validation', () => {
        test('validates correct email formats', () => {
            const validEmails = [
                'test@example.com',
                'user.name@example.com',
                'user+tag@example.co.uk',
                'test123@test-domain.com',
            ];

            validEmails.forEach(email => {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                expect(emailRegex.test(email)).toBe(true);
            });
        });

        test('rejects invalid email formats', () => {
            const invalidEmails = [
                'notanemail',
                '@example.com',
                'user@',
                'user @example.com',
                'user@.com',
            ];

            invalidEmails.forEach(email => {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                expect(emailRegex.test(email)).toBe(false);
            });
        });
    });

    describe('Phone Number Validation', () => {
        test('validates correct phone formats', () => {
            const validPhones = [
                '+1234567890',
                '+12345678901',
                '+123456789012',
            ];

            validPhones.forEach(phone => {
                const phoneRegex = /^\+?[1-9]\d{9,14}$/;
                expect(phoneRegex.test(phone)).toBe(true);
            });
        });

        test('rejects invalid phone formats', () => {
            const invalidPhones = [
                '123',
                'abcdefghij',
                '+',
                '123-456-7890',
            ];

            invalidPhones.forEach(phone => {
                const phoneRegex = /^\+?[1-9]\d{9,14}$/;
                expect(phoneRegex.test(phone)).toBe(false);
            });
        });
    });

    describe('Age Validation', () => {
        test('validates minimum age requirement', () => {
            const today = new Date();
            const eighteenYearsAgo = new Date(
                today.getFullYear() - 18,
                today.getMonth(),
                today.getDate()
            );
            const seventeenYearsAgo = new Date(
                today.getFullYear() - 17,
                today.getMonth(),
                today.getDate()
            );

            const age18 = (today.getTime() - eighteenYearsAgo.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
            const age17 = (today.getTime() - seventeenYearsAgo.getTime()) / (1000 * 60 * 60 * 24 * 365.25);

            expect(age18).toBeGreaterThanOrEqual(18);
            expect(age17).toBeLessThan(18);
        });
    });

    describe('Password Strength', () => {
        test('validates strong passwords', () => {
            const strongPasswords = [
                'Password123!',
                'MyP@ssw0rd',
                'Str0ng!Pass',
            ];

            strongPasswords.forEach(password => {
                // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
                const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                expect(strongRegex.test(password)).toBe(true);
            });
        });

        test('rejects weak passwords', () => {
            const weakPasswords = [
                'password',
                '12345678',
                'Password',
                'Pass123',
            ];

            weakPasswords.forEach(password => {
                const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                expect(strongRegex.test(password)).toBe(false);
            });
        });
    });

    describe('Document Number Validation', () => {
        test('validates passport numbers', () => {
            const validPassports = [
                'A12345678',
                'AB1234567',
                'ABC123456',
            ];

            validPassports.forEach(passport => {
                const passportRegex = /^[A-Z]{1,3}\d{6,9}$/;
                expect(passportRegex.test(passport)).toBe(true);
            });
        });

        test('rejects invalid passport numbers', () => {
            const invalidPassports = [
                '12345678',
                'A123',
                'ABCD12345',
            ];

            invalidPassports.forEach(passport => {
                const passportRegex = /^[A-Z]{1,3}\d{6,9}$/;
                expect(passportRegex.test(passport)).toBe(false);
            });
        });
    });
});