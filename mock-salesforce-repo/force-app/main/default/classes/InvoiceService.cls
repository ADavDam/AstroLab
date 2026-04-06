public with sharing class InvoiceService {
    public static List<Opportunity> fetchOpenOpportunities(Set<Id> accountIds) {
        return [
            SELECT Id, Name, StageName
            FROM Opportunity
            WHERE AccountId IN :accountIds
        ];
    }
}
